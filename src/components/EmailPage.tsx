import { useEffect, useMemo, useState } from "react";
import {
  PenSquare,
  Inbox as InboxIcon,
  Star,
  Send,
  FileText,
  Trash2,
  Mail,
  MailOpen,
  Search,
  RefreshCw,
  ChevronLeft,
  X,
  Minus,
  Tag,
  Reply,
  Check,
  AlertCircle,
  Bell,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  INITIAL_EMAILS,
  type EmailMessage,
  type EmailFolder,
  type EmailLabel,
} from "../data/emailData";
import { EMPLOYEES } from "../data/hrData";
import { Avatar } from "./EmployeesPage";

const LABEL_CLASS: Record<EmailLabel, string> = {
  Work: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
  People: "bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
  Vendor: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  System: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

type FolderKey = EmailFolder | "starred";

const FOLDERS: { key: FolderKey; label: string; icon: typeof InboxIcon }[] = [
  { key: "inbox", label: "Inbox", icon: InboxIcon },
  { key: "starred", label: "Starred", icon: Star },
  { key: "sent", label: "Sent", icon: Send },
  { key: "draft", label: "Drafts", icon: FileText },
  { key: "trash", label: "Trash", icon: Trash2 },
];

/* ---------------- toast ---------------- */

function Toast({ text, icon: Icon }: { text: string; icon: typeof Check }) {
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-fade-up rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl dark:bg-emerald-500 dark:text-slate-950">
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        {text}
      </span>
    </div>
  );
}

/* ---------------- compose window ---------------- */

function ComposeWindow({
  onClose,
  onSend,
}: {
  onClose: () => void;
  onSend: (to: string, subject: string, body: string) => void;
}) {
  const [to, setTo] = useState(EMPLOYEES[1]?.email ?? "");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [minimized, setMinimized] = useState(false);

  const inputCls =
    "w-full bg-transparent px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none dark:text-slate-100";

  return (
    <div className="fixed bottom-0 right-4 z-50 w-full max-w-lg animate-fade-up overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:right-8 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between bg-slate-900 px-4 py-2.5 dark:bg-slate-800">
        <span className="text-xs font-bold text-white">New Message</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMinimized((v) => !v)}
            className="rounded p-1 text-slate-300 transition hover:bg-white/10"
            aria-label="Minimize"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onClose}
            className="rounded p-1 text-slate-300 transition hover:bg-white/10"
            aria-label="Close compose"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {!minimized && (
        <div className="flex flex-col">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800">
            <span className="pl-4 text-xs font-medium text-slate-400">To</span>
            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className={cn(inputCls, "cursor-pointer [&>option]:dark:bg-slate-900")}
            >
              {EMPLOYEES.slice(0, 12).map((e) => (
                <option key={e.id} value={e.email}>
                  {e.email}
                </option>
              ))}
            </select>
          </div>
          <div className="border-b border-slate-100 dark:border-slate-800">
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className={inputCls}
            />
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Compose email…"
            rows={8}
            className={cn(inputCls, "resize-none py-3")}
          />
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 dark:border-slate-800">
            <button
              onClick={() => onSend(to, subject, body)}
              disabled={!to || !subject.trim()}
              className="flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow transition enabled:hover:bg-emerald-500 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950"
            >
              Send
              <Send className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
              aria-label="Discard draft"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- main email page ---------------- */

export default function EmailPage() {
  const [emails, setEmails] = useState<EmailMessage[]>(INITIAL_EMAILS);
  const [folder, setFolder] = useState<FolderKey>("inbox");
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openEmailId, setOpenEmailId] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; icon: typeof Check } | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [spin, setSpin] = useState(false);

  function showToast(text: string, icon: typeof Check = Check) {
    setToast({ text, icon });
    setTimeout(() => setToast(null), 2600);
  }

  const unreadCount = useMemo(
    () => emails.filter((e) => e.folder === "inbox" && e.unread).length,
    [emails]
  );

  const visibleEmails = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return emails
      .filter((e) =>
        folder === "starred" ? e.starred && e.folder !== "trash" : e.folder === folder
      )
      .filter(
        (e) =>
          !q ||
          e.subject.toLowerCase().includes(q) ||
          e.sender.toLowerCase().includes(q) ||
          e.snippet.toLowerCase().includes(q)
      );
  }, [emails, folder, searchQuery]);

  const openEmail = emails.find((e) => e.id === openEmailId) ?? null;
  const allVisibleSelected =
    visibleEmails.length > 0 && visibleEmails.every((e) => selected.has(e.id));

  useEffect(() => setSelected(new Set()), [folder]);

  function openAndMarkRead(e: EmailMessage) {
    setOpenEmailId(e.id);
    if (e.unread) {
      setEmails((list) => list.map((x) => (x.id === e.id ? { ...x, unread: false } : x)));
    }
  }

  function toggleStar(id: string) {
    setEmails((list) => list.map((x) => (x.id === id ? { ...x, starred: !x.starred } : x)));
  }

  function moveEmails(ids: string[], toFolder: EmailFolder) {
    setEmails((list) =>
      list.map((x) => (ids.includes(x.id) ? { ...x, folder: toFolder, unread: toFolder === "inbox" && x.unread } : x))
    );
    setSelected(new Set());
  }

  function setRead(ids: string[], read: boolean) {
    setEmails((list) =>
      list.map((x) => (ids.includes(x.id) ? { ...x, unread: !read } : x))
    );
    setSelected(new Set());
  }

  function deleteForever(ids: string[]) {
    setEmails((list) => list.filter((x) => !ids.includes(x.id)));
    setSelected(new Set());
  }

  function bulk(ids: string[], action: "read" | "unread" | "delete" | "spam") {
    if (action === "read") setRead(ids, true);
    else if (action === "unread") setRead(ids, false);
    else if (action === "delete") {
      if (folder === "trash") deleteForever(ids);
      else moveEmails(ids, "trash");
      showToast(folder === "trash" ? "Deleted forever" : "Moved to Trash", Trash2);
    } else if (action === "spam") {
      deleteForever(ids);
      showToast("Reported as spam", AlertCircle);
    }
  }

  function sendEmail(to: string, subject: string, body: string) {
    const emp = EMPLOYEES.find((e) => e.email === to);
    setEmails((list) => [
      {
        id: `sent-${Date.now()}`,
        folder: "sent",
        sender: "Me",
        senderEmail: "masum.khan@pulsehr.io",
        subject,
        snippet: body.slice(0, 90),
        body: body.split("\n").filter(Boolean),
        time: "now",
        unread: false,
        starred: false,
        label: "Work",
      },
      ...list,
    ]);
    setComposeOpen(false);
    showToast("Message sent", Send);

    // Gmail-alive: auto reply arrives in inbox
    setTimeout(() => {
      const name = emp?.name ?? "Recipient";
      setEmails((list) => [
        {
          id: `auto-${Date.now()}`,
          folder: "inbox",
          sender: name,
          senderEmail: to,
          subject: `Re: ${subject}`,
          snippet: "Thanks for reaching out — got it, I'll get back to you with the details by end of day.",
          body: [
            "Hi Masum,",
            "Thanks for reaching out — got it, I'll get back to you with the details by end of day.",
            `Best, ${name}`,
          ],
          time: "now",
          unread: true,
          starred: false,
          label: "People",
        },
        ...list,
      ]);
      showToast(`New email from ${name}`, Bell);
    }, 4000);
  }

  function sendReply() {
    const text = replyDraft.trim();
    if (!text || !openEmail) return;
    const to = openEmail.senderEmail;
    sendEmail(to, `Re: ${openEmail.subject}`, text);
    setReplyDraft("");
    setOpenEmailId(null);
    setFolder("inbox");
  }

  return (
    <div className="animate-fade-up flex h-[calc(100vh-9.5rem)] min-h-[540px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* ============ LEFT RAIL ============ */}
      <aside className="flex w-60 shrink-0 flex-col border-r border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40 max-md:hidden">
        <button
          onClick={() => setComposeOpen(true)}
          className="flex items-center gap-3 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:scale-[1.02] hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
        >
          <PenSquare className="h-5 w-5" />
          Compose
        </button>

        <nav className="mt-6 space-y-0.5">
          {FOLDERS.map(({ key, label, icon: Icon }) => {
            const active = folder === key;
            const count =
              key === "inbox"
                ? unreadCount
                : key === "draft"
                  ? emails.filter((e) => e.folder === "draft").length
                  : 0;
            return (
              <button
                key={key}
                onClick={() => {
                  setFolder(key);
                  setOpenEmailId(null);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-r-full py-2 pl-4 pr-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                )}
              >
                <Icon className="h-4.5 w-4.5" />
                {label}
                {count > 0 && (
                  <span
                    className={cn(
                      "ml-auto text-xs font-bold",
                      active ? "text-emerald-700 dark:text-emerald-400" : "text-emerald-600 dark:text-emerald-400"
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
          <p className="mb-2 px-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Labels
          </p>
          {(["Work", "People", "Vendor", "System"] as EmailLabel[]).map((l) => (
            <div key={l} className="flex items-center gap-3 px-4 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Tag className={cn("h-3.5 w-3.5", l === "Work" ? "text-indigo-500" : l === "People" ? "text-teal-500" : l === "Vendor" ? "text-amber-500" : "text-slate-400")} />
              {l}
              <span className="ml-auto tabular-nums">
                {emails.filter((e) => e.label === l).length}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white">
          <p className="text-xs font-bold">Storage</p>
          <p className="mt-1 text-[11px] text-emerald-50/90">7.2 GB of 15 GB used</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25">
            <div className="h-full w-[48%] rounded-full bg-white transition-all duration-700" />
          </div>
        </div>
      </aside>

      {/* ============ CENTER ============ */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* toolbar */}
        <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
          <input
            type="checkbox"
            checked={allVisibleSelected}
            onChange={(e) => {
              if (e.target.checked) setSelected(new Set(visibleEmails.map((x) => x.id)));
              else setSelected(new Set());
            }}
            className="h-4 w-4 rounded accent-emerald-600"
            title="Select all"
          />
          {selected.size > 0 && (
            <span className="ml-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {selected.size} selected
            </span>
          )}
          <div className="ml-1 flex items-center gap-0.5">
            <button
              onClick={() => bulk([...selected], "read")}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Mark as read"
            >
              <MailOpen className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => bulk([...selected], "unread")}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Mark as unread"
            >
              <Mail className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => bulk([...selected], "delete")}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              title={folder === "trash" ? "Delete forever" : "Move to Trash"}
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => bulk([...selected], "spam")}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10 dark:hover:text-amber-400"
              title="Report spam"
            >
              <AlertCircle className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => {
                setSpin(true);
                setEmails((l) => [...l].sort(() => Math.random() - 0.5));
                setTimeout(() => setSpin(false), 600);
              }}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Refresh"
            >
              <RefreshCw className={cn("h-4.5 w-4.5 transition-transform", spin && "animate-spin")} />
            </button>
          </div>

          {!openEmail && (
            <div className="ml-auto flex items-center gap-2 text-xs text-slate-400">
              <span className="tabular-nums">
                1–{visibleEmails.length} of {visibleEmails.length}
              </span>
            </div>
          )}
        </div>

        {/* search pill */}
        <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-3 rounded-full bg-slate-100 px-4 py-2 transition focus-within:bg-white focus-within:shadow-md focus-within:ring-2 focus-within:ring-emerald-400/20 dark:bg-slate-800 dark:focus-within:bg-slate-900">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search in ${folder === "starred" ? "mail" : folder}`}
              className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none dark:text-slate-100"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} aria-label="Clear search">
                <X className="h-4 w-4 text-slate-400 hover:text-slate-600" />
              </button>
            )}
          </div>
        </div>

        {/* ============ LIST VIEW ============ */}
        {!openEmail ? (
          <div className="flex-1 overflow-y-auto">
            {visibleEmails.map((e) => {
              const isSelected = selected.has(e.id);
              const isDraft = e.folder === "draft";
              return (
                <div
                  key={e.id}
                  onClick={() => (isDraft ? setComposeOpen(true) : openAndMarkRead(e))}
                  className={cn(
                    "group relative flex cursor-pointer items-center gap-3 border-b border-slate-100 px-4 py-3 transition-colors dark:border-slate-800/70",
                    e.unread
                      ? "bg-white dark:bg-slate-900"
                      : "bg-slate-50/60 dark:bg-slate-950/30",
                    isSelected && "bg-amber-50/70 dark:bg-amber-500/5",
                    "hover:shadow-[inset_0_1px_0_0_rgba(0,0,0,0.03),0_2px_6px_-2px_rgba(0,0,0,0.08)] dark:hover:bg-slate-800/40"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onClick={(x) => x.stopPropagation()}
                    onChange={() =>
                      setSelected((prev) => {
                        const next = new Set(prev);
                        if (next.has(e.id)) next.delete(e.id);
                        else next.add(e.id);
                        return next;
                      })
                    }
                    className="h-4 w-4 shrink-0 rounded accent-emerald-600"
                  />
                  <button
                    onClick={(x) => {
                      x.stopPropagation();
                      toggleStar(e.id);
                    }}
                    className={cn(
                      "shrink-0 rounded p-0.5 transition",
                      e.starred
                        ? "text-amber-400"
                        : "text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400"
                    )}
                    title={e.starred ? "Remove star" : "Star"}
                  >
                    <Star className={cn("h-4.5 w-4.5", e.starred && "fill-amber-400")} />
                  </button>

                  {e.unread && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 transition group-hover:scale-125" />
                  )}
                  <div className="flex min-w-0 flex-1 items-baseline gap-2">
                    <span
                      className={cn(
                        "shrink-0 text-sm",
                        e.unread
                          ? "font-bold text-slate-900 dark:text-white"
                          : "font-medium text-slate-600 dark:text-slate-300"
                      )}
                    >
                      {isDraft ? <span className="font-bold text-rose-600">Draft, </span> : ""}
                      {e.sender === "Me" && !isDraft ? `To: ${e.subject.includes("Interview") ? "Tania" : "vendor@acme.io"}` : e.sender}
                    </span>
                    <span
                      className={cn(
                        "truncate text-sm",
                        e.unread
                          ? "font-bold text-slate-900 dark:text-white"
                          : "text-slate-600 dark:text-slate-300"
                      )}
                    >
                      {e.subject}
                    </span>
                    <span className="hidden truncate text-sm text-slate-400 dark:text-slate-500 md:inline">
                      — {e.snippet}
                    </span>
                    {e.threadCount && e.threadCount > 1 && (
                      <span className="shrink-0 text-xs font-semibold text-slate-400 tabular-nums">
                        {e.threadCount}
                      </span>
                    )}
                  </div>

                  {e.label && (
                    <span className={cn("hidden shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold xl:inline-flex", LABEL_CLASS[e.label])}>
                      {e.label}
                    </span>
                  )}

                  <span className="shrink-0 text-xs font-medium text-slate-400 tabular-nums">
                    {e.time}
                  </span>

                  {/* hover quick actions (Gmail-style) */}
                  <div className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-0.5 rounded-xl border border-slate-200 bg-white px-2 py-1 opacity-0 shadow-lg transition group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-800">
                    <button
                      onClick={(x) => {
                        x.stopPropagation();
                        bulk([e.id], e.unread ? "read" : "unread");
                      }}
                      className="rounded p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700"
                      title={e.unread ? "Mark as read" : "Mark as unread"}
                    >
                      {e.unread ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={(x) => {
                        x.stopPropagation();
                        bulk([e.id], "delete");
                      }}
                      className="rounded p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {visibleEmails.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <InboxIcon className="h-10 w-10 text-slate-200 dark:text-slate-700" />
                <p className="mt-3 text-sm font-medium text-slate-400">
                  Nothing in here. Enjoy your day!
                </p>
              </div>
            )}
          </div>
        ) : (
          /* ============ CONVERSATION VIEW ============ */
          <div className="flex-1 overflow-y-auto">
            <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
              <button
                onClick={() => setOpenEmailId(null)}
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Back to list"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => {
                  bulk([openEmail.id], "delete");
                  setOpenEmailId(null);
                }}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                title="Move to Trash"
              >
                <Trash2 className="h-4.5 w-4.5" />
              </button>
              <button
                onClick={() => bulk([openEmail.id], "spam")}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10"
                title="Report spam"
              >
                <AlertCircle className="h-4.5 w-4.5" />
              </button>
              <button
                onClick={() => {
                  setRead([openEmail.id], false);
                  setOpenEmailId(null);
                }}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Mark as unread"
              >
                <Mail className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="mx-auto max-w-3xl px-6 py-8">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  {openEmail.subject}
                </h1>
                {openEmail.label && (
                  <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold", LABEL_CLASS[openEmail.label])}>
                    {openEmail.label}
                  </span>
                )}
              </div>

              {/* message card */}
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950/40">
                <div className="flex items-start gap-3.5 p-5">
                  <Avatar name={openEmail.sender === "Me" ? "Masum Khan" : openEmail.sender} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {openEmail.sender}
                        </span>
                        <span className="ml-2 text-xs text-slate-400">
                          &lt;{openEmail.senderEmail}&gt;
                        </span>
                      </div>
                      <span className="text-xs font-medium text-slate-400 tabular-nums">
                        {openEmail.time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      to {openEmail.sender === "Me" ? openEmail.senderEmail : "me"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleStar(openEmail.id)}
                      className={cn(
                        "rounded p-1.5 transition",
                        openEmail.starred
                          ? "text-amber-400"
                          : "text-slate-300 hover:text-slate-500 dark:text-slate-600"
                      )}
                    >
                      <Star className={cn("h-4.5 w-4.5", openEmail.starred && "fill-amber-400")} />
                    </button>
                    <button
                      onClick={() => document.getElementById("reply-box")?.focus()}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                      title="Reply"
                    >
                      <Reply className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3.5 border-t border-slate-100 px-5 py-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  {openEmail.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>

              {/* reply box (Gmail bottom strip) */}
              <button
                className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left transition hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
                onClick={() => document.getElementById("reply-box")?.focus()}
              >
                <Avatar name="Masum Khan" />
                <span className="text-sm text-slate-400">
                  Click here to <span className="font-semibold text-slate-600 dark:text-slate-300">Reply</span> or Forward
                </span>
              </button>

              <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 shadow-sm transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900">
                <textarea
                  id="reply-box"
                  rows={4}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder={`Reply to ${openEmail.sender}…`}
                  className="w-full resize-none bg-white px-5 py-4 text-sm text-slate-800 placeholder-slate-400 outline-none dark:bg-slate-900 dark:text-slate-100"
                />
                <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 dark:bg-slate-800">
                  <span className="text-xs text-slate-400">to: {openEmail.senderEmail}</span>
                  <button
                    onClick={sendReply}
                    disabled={!replyDraft.trim()}
                    className="flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white transition enabled:hover:bg-emerald-500 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* compose + toast */}
      {composeOpen && (
        <ComposeWindow onClose={() => setComposeOpen(false)} onSend={sendEmail} />
      )}
      {toast && <Toast text={toast.text} icon={toast.icon} />}
    </div>
  );
}
