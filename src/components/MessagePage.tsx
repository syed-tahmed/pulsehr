import { useEffect, useRef, useState } from "react";
import {
  Hash,
  Search,
  Star,
  Phone,
  Video,
  Info,
  Plus,
  Paperclip,
  Smile,
  SendHorizontal,
  ThumbsUp,
  Heart,
  CheckCheck,
  Headphones,
  X,
  Users,
  Pin,
  Bell,
  AtSign,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  CONVERSATIONS,
  ME_NAME,
  type Conversation,
  type ChatMessage,
} from "../data/chatData";

const AVATAR_BG = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-blue-600",
];

function ChatAvatar({
  name,
  size = "md",
  online,
  away,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  online?: boolean;
  away?: boolean;
}) {
  const cls = AVATAR_BG[name.charCodeAt(0) % AVATAR_BG.length];
  const dim =
    size === "lg" ? "h-14 w-14 text-base" : size === "sm" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs";
  return (
    <div className="relative shrink-0">
      <div
        className={cn(
          "flex items-center justify-center rounded-xl bg-gradient-to-br font-bold text-white shadow-sm",
          dim,
          cls
        )}
      >
        {name.split(" ").map((p) => p[0]).join("").slice(0, 3).toUpperCase()}
      </div>
      {(online || away) && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900",
            online ? "bg-emerald-500" : "bg-amber-400"
          )}
        />
      )}
    </div>
  );
}

function ReactionIcon({ kind, className }: { kind: "thumbs" | "heart" | "check"; className?: string }) {
  if (kind === "heart") return <Heart className={className} />;
  if (kind === "check") return <CheckCheck className={className} />;
  return <ThumbsUp className={className} />;
}

/* ---------------- main page ---------------- */

export default function MessagePage() {
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS);
  const [activeId, setActiveId] = useState(CONVERSATIONS[0].id);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [mutedIds, setMutedIds] = useState<Set<string>>(new Set());
  const [showInfo, setShowInfo] = useState(true);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [starred, setStarred] = useState<Set<string>>(new Set());
  const replyCounter = useRef<Record<string, number>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  const active = conversations.find((c) => c.id === activeId)!;

  const channels = conversations.filter((c) => c.type === "channel");
  const dms = conversations.filter((c) => c.type === "dm");

  const filteredChannels = channels.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const filteredDms = dms.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  // scroll to bottom on messages / conversation change
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [activeId, active.messages.length, typingUser]);

  function openConversation(id: string) {
    setActiveId(id);
    setConversations((list) =>
      list.map((c) => (c.id === id ? { ...c, unread: 0 } : c))
    );
  }

  function pushMessage(convId: string, message: ChatMessage) {
    setConversations((list) =>
      list.map((c) =>
        c.id === convId ? { ...c, messages: [...c.messages, message] } : c
      )
    );
  }

  function nowTime() {
    return new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).replace(" ", "\u00A0");
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    pushMessage(activeId, {
      id: `u-${Date.now()}`,
      author: ME_NAME,
      time: nowTime(),
      text,
      mine: true,
    });
    setDraft("");
    simulateReply();
  }

  function simulateReply() {
    const conv = conversations.find((c) => c.id === activeId)!;
    const pool = conv.replies;
    if (!pool.length) return;
    const convId = activeId;
    const idx = replyCounter.current[convId] ?? 0;
    let flat = 0;
    let chosen = pool[0];
    let textIndex = 0;
    // walk through replies round-robin across authors and texts
    for (const r of pool) for (let i = 0; i < r.texts.length; i++) {
      if (flat === idx) {
        chosen = r;
        textIndex = i;
      }
      flat++;
    }
    replyCounter.current[convId] = (idx + 1) % flat;

    const delay = 900 + Math.random() * 800;
    setTimeout(() => {
      if (activeId === convId) setTypingUser(chosen.author);
      setTimeout(() => {
        setTypingUser(null);
        pushMessage(convId, {
          id: `a-${Date.now()}`,
          author: chosen.author,
          time: nowTime(),
          text: chosen.texts[textIndex],
        });
        // bump unread if user navigated away meanwhile
        setConversations((list) =>
          list.map((c) =>
            c.id === convId && convId !== activeId ? c : c
          )
        );
      }, 1400 + Math.random() * 900);
    }, delay);
  }

  function addReaction(msgId: string, kind: "thumbs" | "heart" | "check") {
    setConversations((list) =>
      list.map((c) =>
        c.id !== activeId
          ? c
          : {
              ...c,
              messages: c.messages.map((m) => {
                if (m.id !== msgId) return m;
                const reactions = [...(m.reactions ?? [])];
                const found = reactions.find((r) => r.icon === kind);
                if (found) found.count += 1;
                else reactions.push({ icon: kind, count: 1 });
                return { ...m, reactions };
              }),
            }
      )
    );
  }

  const [reactionPicker, setReactionPicker] = useState<string | null>(null);

  const convLabel =
    active.type === "channel" ? `#${active.name}` : active.name;

  function ConvoItem({ c }: { c: Conversation }) {
    const isActive = c.id === activeId;
    return (
      <button
        onClick={() => openConversation(c.id)}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition",
          isActive
            ? "bg-slate-900 text-white shadow dark:bg-emerald-500/15 dark:text-emerald-400"
            : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        )}
      >
        {c.type === "channel" ? (
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
              isActive
                ? "bg-white/15 text-white dark:bg-transparent dark:text-emerald-400"
                : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
            )}
          >
            <Hash className="h-3.5 w-3.5" />
          </span>
        ) : (
          <ChatAvatar name={c.name} size="sm" online={c.online} away={c.away} />
        )}
        <span className="truncate text-sm font-medium">{c.type === "channel" ? `# ${c.name}` : c.name}</span>
        {c.unread > 0 && (
          <span
            className={cn(
              "ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
              isActive ? "bg-emerald-400 text-emerald-950" : "bg-emerald-500 text-white"
            )}
          >
            {c.unread}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="animate-fade-up flex h-[calc(100vh-9.5rem)] min-h-[540px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* ================= LEFT RAIL ================= */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40 max-md:hidden">
        <div className="border-b border-slate-100 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h1 className="text-base font-bold text-slate-900 dark:text-white">
              Messages
            </h1>
            <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-emerald-500 dark:text-slate-950">
              {conversations.reduce((s, c) => s + c.unread, 0)} new
            </span>
          </div>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-3">
          <div>
            <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Channels
            </p>
            <div className="space-y-0.5">
              {filteredChannels.map((c) => (
                <ConvoItem key={c.id} c={c} />
              ))}
              <button
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-600">
                  <Plus className="h-3.5 w-3.5" />
                </span>
                Add channel
              </button>
            </div>
          </div>

          <div>
            <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Direct Messages
            </p>
            <div className="space-y-0.5">
              {filteredDms.map((c) => (
                <ConvoItem key={c.id} c={c} />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Apps
            </p>
            <div className="space-y-0.5">
              {["PulseHR Bot", "Standup Notes"].map((label) => (
                <div
                  key={label}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-slate-500 dark:text-slate-400"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600 dark:from-slate-700 dark:to-slate-600 dark:text-slate-200">
                    <AtSign className="h-3.5 w-3.5" />
                  </span>
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-sm dark:bg-slate-800">
            <ChatAvatar name={ME_NAME} size="sm" online />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-800 dark:text-white">
                {ME_NAME}
              </p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400">
                Active
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= CENTER THREAD ================= */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* thread header */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          {active.type === "channel" ? (
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
              <Hash className="h-4.5 w-4.5" />
            </span>
          ) : (
            <ChatAvatar name={active.name} online={active.online} away={active.away} />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                {convLabel}
              </h2>
              <button
                onClick={() =>
                  setStarred((prev) => {
                    const next = new Set(prev);
                    if (next.has(active.id)) next.delete(active.id);
                    else next.add(active.id);
                    return next;
                  })
                }
                className={cn(
                  "rounded p-0.5 transition",
                  starred.has(active.id)
                    ? "text-amber-400"
                    : "text-slate-300 hover:text-slate-500 dark:text-slate-600"
                )}
                aria-label="Star conversation"
              >
                <Star className={cn("h-4 w-4", starred.has(active.id) && "fill-amber-400")} />
              </button>
            </div>
            <p className="truncate text-xs text-slate-400 dark:text-slate-500">
              {active.type === "channel"
                ? `${active.topic} · ${Math.floor(12 + Math.random() * 24)} members`
                : active.online
                  ? `${active.topic} · Online`
                  : `${active.topic} · ${active.away ? "Away" : "Offline"}`}
            </p>
          </div>
          <div className="hidden items-center gap-1 sm:flex">
            <button
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Voice call"
            >
              <Phone className="h-4.5 w-4.5" />
            </button>
            <button
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Video call"
            >
              <Video className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() =>
                setMutedIds((prev) => {
                  const next = new Set(prev);
                  if (next.has(active.id)) next.delete(active.id);
                  else next.add(active.id);
                  return next;
                })
              }
              className={cn(
                "rounded-lg p-2 transition",
                mutedIds.has(active.id)
                  ? "bg-rose-50 text-rose-500 dark:bg-rose-500/10"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              )}
              title="Mute notifications"
            >
              <Bell className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => setShowInfo((v) => !v)}
              className={cn(
                "rounded-lg p-2 transition",
                showInfo
                  ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              )}
              title="Conversation details"
            >
              <Info className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* messages */}
        <div ref={scrollRef} className="flex-1 space-y-1 overflow-y-auto px-5 py-4">
          {/* day divider */}
          <div className="flex items-center gap-3 pb-4 pt-1">
            <span className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
            <span className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-500 dark:border-slate-700 dark:text-slate-400">
              {active.day}
            </span>
            <span className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
          </div>

          {active.messages.map((m, i) => {
            const prev = active.messages[i - 1];
            const sameAuthor = prev && prev.author === m.author;
            return (
              <div
                key={m.id}
                className={cn(
                  "group relative flex gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/50",
                  sameAuthor && "pt-0"
                )}
              >
                {sameAuthor ? (
                  <span className="w-9 shrink-0 pt-1 text-right text-[10px] text-transparent transition group-hover:text-slate-400">
                    {m.time.split(" ")[0]}
                  </span>
                ) : (
                  <ChatAvatar
                    name={m.author}
                    size="md"
                    online={!m.mine && active.type === "dm" ? active.online : undefined}
                  />
                )}
                <div className="min-w-0 flex-1">
                  {!sameAuthor && (
                    <div className="flex items-baseline gap-2">
                      <span
                        className={cn(
                          "text-sm font-bold",
                          m.mine
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-slate-900 dark:text-white"
                        )}
                      >
                        {m.mine ? "You" : m.author}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                        {m.time}
                      </span>
                    </div>
                  )}
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {m.text}
                  </p>

                  {m.reactions && m.reactions.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.reactions.map((r) => (
                        <button
                          key={r.icon}
                          onClick={() => addReaction(m.id, r.icon)}
                          className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10"
                        >
                          <ReactionIcon kind={r.icon} className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-bold text-slate-600 tabular-nums dark:text-slate-300">
                            {r.count}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* hover quick-reaction */}
                <div className="pointer-events-none absolute -top-3.5 right-4 flex overflow-hidden rounded-lg border border-slate-200 bg-white opacity-0 shadow-lg transition group-hover:pointer-events-auto group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-800">
                  {(["thumbs", "heart", "check"] as const).map((k) => (
                    <button
                      key={k}
                      onClick={() => addReaction(m.id, k)}
                      className="p-2 text-slate-500 transition hover:bg-slate-50 hover:text-emerald-600 dark:text-slate-400 dark:hover:bg-slate-700"
                    >
                      <ReactionIcon kind={k} className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          {/* typing indicator */}
          {typingUser && (
            <div className="flex items-center gap-3 px-2 pt-2">
              <ChatAvatar name={typingUser} size="md" />
              <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-slate-100 px-3.5 py-2.5 dark:bg-slate-800">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 dark:bg-slate-500"
                    style={{ animationDelay: `${d * 150}ms` }}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-400">{typingUser} is typing…</span>
            </div>
          )}
        </div>

        {/* composer */}
        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-950/40">
            <div className="flex items-center gap-1 px-3 pt-3">
              <button
                className="rounded-lg bg-slate-100 p-1.5 text-slate-500 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Add attachment"
              >
                <Plus className="h-4 w-4" />
              </button>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") send();
                }}
                placeholder={`Message ${convLabel}`}
                className="w-full bg-transparent px-2 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none dark:text-slate-100"
              />
            </div>
            <div className="flex items-center justify-between px-3 pb-2.5 pt-1">
              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => setReactionPicker((v) => (v ? null : "picker"))}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                  title="Insert quick note"
                >
                  <Smile className="h-4.5 w-4.5" />
                </button>
                <button
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                  title="Attach file"
                >
                  <Paperclip className="h-4.5 w-4.5" />
                </button>
                <button
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                  title="Mention someone"
                >
                  <AtSign className="h-4.5 w-4.5" />
                </button>
              </div>
              <button
                onClick={send}
                disabled={!draft.trim()}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow transition enabled:hover:bg-slate-700 disabled:opacity-30 dark:bg-emerald-500 dark:text-slate-950 dark:enabled:hover:bg-emerald-400"
              >
                Send
                <SendHorizontal className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* quick-note picker */}
          {reactionPicker && (
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                "Sounds good!",
                "On it, will update by EOD.",
                "Can we move this to tomorrow?",
                "LGTM 🚀",
                "Ping me when ready.",
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setDraft(q.replace(" 🚀", ""));
                    setReactionPicker(null);
                  }}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400"
                >
                  {q.replace(" 🚀", "")}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================= RIGHT INFO PANEL ================= */}
      <div
        className={cn(
          "w-64 shrink-0 overflow-hidden border-l border-slate-100 bg-slate-50/60 transition-all duration-300 dark:border-slate-800 dark:bg-slate-950/40 max-xl:hidden",
          !showInfo && "w-0 border-0"
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {active.type === "channel" ? "About" : "Profile"}
            </h3>
            <button
              onClick={() => setShowInfo(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            {active.type === "channel" ? (
              <>
                <div>
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Topic
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {active.topic}
                  </p>
                </div>
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Members
                  </p>
                  <div className="space-y-2">
                    {[
                      { name: ME_NAME, role: "You (owner)", online: true },
                      ...active.messages
                        .filter((m) => !m.mine)
                        .filter(
                          (m, i, a) => a.findIndex((x) => x.author === m.author) === i
                        )
                        .slice(0, 4)
                        .map((m, i) => ({
                          name: m.author,
                          role: i === 0 ? "Moderator" : "Member",
                          online: i % 2 === 0,
                        })),
                    ].map((p) => (
                      <div key={p.name} className="flex items-center gap-2.5">
                        <ChatAvatar name={p.name} size="sm" online={p.online} away={!p.online} />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {p.name}
                          </p>
                          <p className="text-[10px] text-slate-400">{p.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="mx-auto w-fit">
                  <ChatAvatar name={active.name} size="lg" online={active.online} away={active.away} />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {active.name}
                </p>
                <p className="text-xs text-slate-400">{active.topic}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400">
                    <Phone className="h-3.5 w-3.5" /> Call
                  </button>
                  <button className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                    <Video className="h-3.5 w-3.5" /> Video
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1 border-t border-slate-200 pt-4 dark:border-slate-800">
              {[
                { icon: Pin, label: "Pinned items", badge: "2" },
                { icon: Users, label: "Shared files", badge: "14" },
                { icon: Headphones, label: "Huddle", badge: undefined },
              ].map((row) => (
                <button
                  key={row.label}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <row.icon className="h-4 w-4 text-slate-400" />
                  {row.label}
                  {row.badge && (
                    <span className="ml-auto rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                      {row.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
