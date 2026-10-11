import { useMemo, useState } from "react";
import { Plus, Video, X } from "lucide-react";
import { cn } from "../utils/cn";
import {
  INITIAL_MEETINGS,
  ROOM_OPTIONS,
  type MeetingItem,
  type MeetingColorKey,
} from "../data/meetingData";
import RoomView from "./RoomView";
import { EMPLOYEES } from "../data/hrData";

const AVATAR_BG = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-blue-600",
];

function SmallAvatar({ name }: { name: string }) {
  return (
    <div
      title={name}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900",
        AVATAR_BG[name.charCodeAt(0) % AVATAR_BG.length]
      )}
    >
      {name.split(" ").map((p) => p[0]).join("")}
    </div>
  );
}

const COLOR_MAP: Record<
  MeetingColorKey,
  { iconBg: string; iconText: string; badge: string }
> = {
  violet: {
    iconBg: "bg-violet-50 dark:bg-violet-500/10",
    iconText: "text-violet-600 dark:text-violet-400",
    badge: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  },
  emerald: {
    iconBg: "bg-emerald-50 dark:bg-emerald-500/10",
    iconText: "text-emerald-600 dark:text-emerald-400",
    badge: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  rose: {
    iconBg: "bg-rose-50 dark:bg-rose-500/10",
    iconText: "text-rose-600 dark:text-rose-400",
    badge: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
  },
  sky: {
    iconBg: "bg-sky-50 dark:bg-sky-500/10",
    iconText: "text-sky-600 dark:text-sky-400",
    badge: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
  },
  cyan: {
    iconBg: "bg-cyan-50 dark:bg-cyan-500/10",
    iconText: "text-cyan-600 dark:text-cyan-400",
    badge: "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400",
  },
};

/* ---------------- Add Meeting Modal ---------------- */

function AddMeetingModal({
  instant,
  onClose,
  onAdd,
}: {
  instant: boolean;
  onClose: () => void;
  onAdd: (m: MeetingItem) => void;
}) {
  const [title, setTitle] = useState(instant ? "Instant Team Huddle" : "");
  const [time, setTime] = useState(instant ? "Now - 30 min" : "10:00 - 12:00");
  const [group, setGroup] = useState<MeetingItem["group"]>(instant ? "Today" : "Tomorrow");
  const [room, setRoom] = useState(ROOM_OPTIONS[0]);
  const [withVideo, setWithVideo] = useState(true);

  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {instant ? "Start Instant Meeting" : "Add New Meeting"}
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Meeting title</label>
            <input className={inputCls} placeholder="e.g. UI/UX Design Team Meeting" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Time slot</label>
              <input className={inputCls} value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Day group</label>
              <select className={inputCls} value={group} onChange={(e) => setGroup(e.target.value as MeetingItem["group"])}>
                <option value="14 July">14 July</option>
                <option value="Today">Today</option>
                <option value="Tomorrow">Tomorrow</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Room</label>
            <select className={inputCls} value={room} onChange={(e) => setRoom(e.target.value)}>
              {ROOM_OPTIONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
            Enable video room
            <button
              type="button"
              onClick={() => setWithVideo((v) => !v)}
              className={cn(
                "relative h-6 w-11 rounded-full transition-colors",
                withVideo ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"
              )}
              aria-label="Toggle video"
            >
              <span
                className={cn(
                  "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all",
                  withVideo ? "left-[22px]" : "left-0.5"
                )}
              />
            </button>
          </label>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            onClick={() => {
              const colors: MeetingColorKey[] = ["violet", "emerald", "rose", "sky", "cyan"];
              onAdd({
                id: `mt-${Date.now()}`,
                title: title.trim() || (instant ? "Instant Team Huddle" : "New Meeting"),
                time,
                description:
                  "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
                participants: [EMPLOYEES[0].name, EMPLOYEES[1].name, EMPLOYEES[2].name],
                extraCount: 5,
                group,
                color: colors[Math.floor(Math.random() * colors.length)],
                room,
              });
              onClose();
            }}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow dark:bg-emerald-500 dark:text-slate-950"
          >
            {instant ? "Start Now" : "Schedule Meeting"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Main Meeting Page ---------------- */

export default function MeetingPage() {
  const [meetings, setMeetings] = useState<MeetingItem[]>(INITIAL_MEETINGS);
  const [tab, setTab] = useState<"meeting" | "room">("meeting");
  const [showAdd, setShowAdd] = useState<"new" | "instant" | null>(null);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  const groups: MeetingItem["group"][] = ["14 July", "Today", "Tomorrow"];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return meetings.filter((m) => !q || m.title.toLowerCase().includes(q));
  }, [meetings, search]);

  function joinRoom(id: string) {
    setJoinedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (!joinedIds.has(id)) setTab("room");
  }

  /* ---------------- Room (video) view ---------------- */
  if (tab === "room") {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          {(
            [
              { v: "meeting", label: "Meeting" },
              { v: "room", label: "Room" },
            ] as const
          ).map((t) => (
            <button
              key={t.v}
              onClick={() => setTab(t.v)}
              className={cn(
                "rounded-xl px-6 py-2.5 text-sm font-semibold transition-all duration-200",
                tab === t.v
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20"
                  : "border border-slate-200 bg-white text-slate-400 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500 dark:hover:text-slate-200"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <RoomView onLeave={() => setTab("meeting")} />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Tabs + action buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(
            [
              { v: "meeting", label: "Meeting" },
              { v: "room", label: "Room" },
            ] as const
          ).map((t) => (
            <button
              key={t.v}
              onClick={() => setTab(t.v)}
              className={cn(
                "rounded-xl px-6 py-2.5 text-sm font-semibold transition-all duration-200",
                tab === t.v
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20"
                  : "border border-slate-200 bg-white text-slate-400 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500 dark:hover:text-slate-200"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter meetings…"
              className="w-44 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <button
            onClick={() => setShowAdd("new")}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add New Meeting
          </button>
          <button
            onClick={() => setShowAdd("instant")}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Instant Meeting
          </button>
        </div>
      </div>

      {/* Date-grouped cards */}
      {groups.map((g) => {
        const items = filtered.filter((m) => m.group === g);
        if (items.length === 0) return null;
        return (
          <section key={g} className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{g}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((m) => {
                const c = COLOR_MAP[m.color];
                const joined = joinedIds.has(m.id);
                return (
                  <div
                    key={m.id}
                    className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className={cn("flex h-11 w-11 items-center justify-center rounded-full", c.iconBg)}>
                      <Video className={cn("h-5 w-5", c.iconText)} strokeWidth={2.2} />
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                      {m.title}
                    </h3>
                    <span className={cn("mt-2 inline-flex rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums", c.badge)}>
                      {m.time}
                    </span>
                    {m.room && (
                      <p className="mt-1.5 text-xs font-medium text-slate-400 dark:text-slate-500">
                        {m.room}
                      </p>
                    )}

                    <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {m.description}
                    </p>

                    <div className="mt-4 flex items-center">
                      <div className="flex -space-x-2">
                        {m.participants.map((p) => (
                          <SmallAvatar key={p} name={p} />
                        ))}
                      </div>
                      <span className="ml-2 flex h-6 items-center rounded-full bg-cyan-100 px-2 text-[11px] font-bold text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-400">
                        +{m.extraCount}
                      </span>
                    </div>

                    <button
                      onClick={() => joinRoom(m.id)}
                      className={cn(
                        "mt-5 w-full rounded-2xl py-3 text-sm font-bold transition",
                        joined
                          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-400 dark:bg-emerald-500 dark:text-slate-950"
                          : "bg-slate-950 text-white shadow-md hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700"
                      )}
                    >
                      {joined ? "Joined ✓" : "Join Meeting"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center text-sm text-slate-400 dark:border-slate-700">
          No meetings match your filter.
        </div>
      )}

      {showAdd && (
        <AddMeetingModal
          instant={showAdd === "instant"}
          onClose={() => setShowAdd(null)}
          onAdd={(m) => setMeetings([m, ...meetings])}
        />
      )}
    </div>
  );
}
