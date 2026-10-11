import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronDown,
  Plus,
  MoreHorizontal,
  Check,
  PenLine,
  Trash2,
  Eye,
  Phone,
  MessageCircle,
  CalendarClock,
  CalendarCheck2,
  ActivitySquare,
  Flag,
  ClipboardList,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  INITIAL_TASKS,
  MEMBER_POOL,
  type Task,
  type TaskStatus,
  type TaskPriority,
  ACCENTS,
} from "../data/projectData";

/* ---------------- helpers ---------------- */

const AVATAR_BG = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-blue-600",
];

function MiniAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <div
      title={name}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900",
        AVATAR_BG[name.charCodeAt(0) % AVATAR_BG.length],
        className
      )}
    >
      {name.split(" ").map((p) => p[0]).join("")}
    </div>
  );
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "To Do",
  ongoing: "On Going",
  complete: "Complete",
};

/* ---------------- card action menu ---------------- */

function CardMenu({
  open,
  onToggle,
  onView,
  onEdit,
  onDelete,
  accent,
}: {
  open: boolean;
  onToggle: () => void;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  accent: string;
}) {
  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className="rounded-lg p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        style={{ color: accent }}
        aria-label="Task actions"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
          <button
            onClick={(e) => { e.stopPropagation(); onView(); }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
          >
            <Eye className="h-3.5 w-3.5" /> View
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
          >
            <PenLine className="h-3.5 w-3.5" /> Edit
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- board cards ---------------- */

function TodoCard({ task, menu, children }: { task: Task; menu: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <h3 className="font-bold text-slate-900 dark:text-white">{task.name}</h3>
        {menu}
      </div>
      <p className="mt-3 text-sm font-semibold" style={{ color: task.accent }}>
        {task.deadline}
      </p>
      {children}
    </div>
  );
}

/* ---------------- form view ---------------- */

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

function ListEditor({
  items,
  onChange,
  placeholder,
  addLabel = "+ Add",
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
  addLabel?: string;
}) {
  const [draft, setDraft] = useState("");
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
      {items.map((item, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
          <span className="truncate">{item}</span>
          <button
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            className="rounded p-1 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500 dark:text-slate-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            aria-label="Remove"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <div className="flex items-center gap-2 bg-white px-4 py-2.5 dark:bg-slate-900">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              onChange([...items, draft.trim()]);
              setDraft("");
            }
          }}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none dark:text-slate-200"
        />
        <button
          onClick={() => {
            if (draft.trim()) {
              onChange([...items, draft.trim()]);
              setDraft("");
            }
          }}
          className="shrink-0 text-xs font-bold text-violet-600 transition hover:text-violet-800 dark:text-violet-400"
        >
          {addLabel}
        </button>
      </div>
    </div>
  );
}

function TaskForm({
  initial,
  onSave,
  onBack,
}: {
  initial: Task | null;
  onSave: (t: Task) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [start, setStart] = useState(initial?.created ?? "");
  const [end, setEnd] = useState(initial?.deadline ?? "");
  const [members, setMembers] = useState<string[]>(initial?.members ?? []);
  const [statistic, setStatistic] = useState<TaskStatus>(initial?.status ?? "todo");
  const [notes, setNotes] = useState<string[]>(initial?.notes ?? []);
  const [priority, setPriority] = useState<TaskPriority>(initial?.priority ?? "High");
  const [feedback, setFeedback] = useState<string[]>(initial?.feedback ?? []);
  const [meeting, setMeeting] = useState(initial?.meeting ?? "");
  const [memberPick, setMemberPick] = useState("");

  const STAT_OPTIONS: { v: TaskStatus; label: string }[] = [
    { v: "todo", label: "Upcoming" },
    { v: "ongoing", label: "Ongoing" },
    { v: "complete", label: "Complete" },
  ];

  function save() {
    if (!name.trim()) return;
    onSave({
      id: initial?.id ?? `TSK-${Math.floor(Math.random() * 9000) + 1000}`,
      name: name.trim(),
      description:
        initial?.description ??
        "Newly created task — add a description in a future edit.",
      created: start || "Today",
      deadline: end || "2 Weeks Left, 7pm",
      teamLead: members[0] ?? "Unassigned",
      members,
      status: statistic,
      progress: initial?.progress ?? (statistic === "complete" ? 100 : statistic === "ongoing" ? 40 : 0),
      priority,
      notes,
      feedback,
      meeting,
      accent: initial?.accent ?? ACCENTS[Math.floor(Math.random() * ACCENTS.length)],
    });
  }

  const available = MEMBER_POOL.filter((m) => !members.includes(m));

  return (
    <div className="space-y-7">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-lg font-bold text-slate-900 transition hover:text-slate-600 dark:text-white dark:hover:text-slate-300"
      >
        <ChevronLeft className="h-5 w-5" />
        Back
      </button>

      {/* name + dates */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-[1fr_280px_280px]">
        <div>
          <label className="mb-2 block text-sm font-bold text-emerald-600 dark:text-emerald-400">
            Task Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Design app UI"
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold text-blue-600 dark:text-blue-400">
            Starting Date
          </label>
          <div className="relative">
            <input
              value={start}
              onChange={(e) => setStart(e.target.value)}
              placeholder="10/3/2025"
              className={cn(inputCls, "pr-11")}
            />
            <CalendarClock className="pointer-events-none absolute right-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-blue-500" />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold text-rose-700 dark:text-rose-400">
            Ending Date
          </label>
          <div className="relative">
            <input
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              placeholder="17/3/2025"
              className={cn(inputCls, "pr-11")}
            />
            <CalendarCheck2 className="pointer-events-none absolute right-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-rose-600" />
          </div>
        </div>
      </div>

      {/* team members */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
          Team Members <ChevronDown className="h-4 w-4" />
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          {members.map((m) => (
            <div
              key={m}
              className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <span className="flex items-center gap-2.5">
                <MiniAvatar name={m} />
                {m}
              </span>
              <button
                onClick={() => setMembers(members.filter((x) => x !== m))}
                className="rounded p-1 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500 dark:text-slate-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                aria-label={`Remove ${m}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <div className="flex items-center gap-2 bg-white px-4 py-2.5 dark:bg-slate-900">
            <select
              value={memberPick}
              onChange={(e) => setMemberPick(e.target.value)}
              className="w-full cursor-pointer bg-transparent text-sm text-slate-500 outline-none dark:text-slate-400 [&>option]:dark:bg-slate-900"
            >
              <option value="">Select a member to add…</option>
              {available.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                if (memberPick) {
                  setMembers([...members, memberPick]);
                  setMemberPick("");
                }
              }}
              className="shrink-0 text-xs font-bold text-violet-600 transition hover:text-violet-800 dark:text-violet-400"
            >
              + Add
            </button>
          </div>
        </div>
      </div>

      {/* statistic */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
          Statistic <ChevronDown className="h-4 w-4" />
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          {STAT_OPTIONS.map((o) => (
            <button
              key={o.v}
              onClick={() => setStatistic(o.v)}
              className={cn(
                "flex w-full items-center justify-between border-b border-slate-100 px-4 py-3.5 text-left text-sm transition last:border-0 dark:border-slate-800",
                statistic === o.v
                  ? "bg-emerald-50/70 font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                  : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60"
              )}
            >
              {o.label}
              {statistic === o.v && <Check className="h-4 w-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* note */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
          Note <ChevronDown className="h-4 w-4" />
        </p>
        <ListEditor items={notes} onChange={setNotes} placeholder="Add a note and press Enter…" />
      </div>

      {/* priority */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
          Priority <ChevronDown className="h-4 w-4" />
        </p>
        <div className="flex gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
          {(["High", "Medium", "Low"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={cn(
                "flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition",
                priority === p
                  ? p === "High"
                    ? "bg-rose-50 text-rose-600 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/30"
                    : p === "Medium"
                      ? "bg-amber-50 text-amber-600 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30"
                      : "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30"
                  : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* feedback */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
          Feedback <ChevronDown className="h-4 w-4" />
        </p>
        <ListEditor items={feedback} onChange={setFeedback} placeholder="Add feedback and press Enter…" />
      </div>

      {/* meeting */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
          Meeting <ChevronDown className="h-4 w-4" />
          <span className="text-sm font-normal text-slate-400">(Optional)</span>
        </p>
        <input
          value={meeting}
          onChange={(e) => setMeeting(e.target.value)}
          placeholder="12/06/2025, Monday, 09:00 PM"
          className={inputCls}
        />
      </div>

      <button
        onClick={save}
        disabled={!name.trim()}
        className="rounded-xl bg-slate-900 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition enabled:hover:bg-slate-700 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:enabled:hover:bg-emerald-400"
      >
        Save
      </button>
    </div>
  );
}

/* ---------------- detail view ---------------- */

function InfoChip({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: typeof Flag;
  label: string;
  value: string;
  className: string;
}) {
  return (
    <div className={cn("flex items-center gap-3.5 rounded-2xl border p-4", className)}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80 shadow-sm dark:bg-white/10">
        <Icon className="h-5 w-5 text-slate-700 dark:text-slate-200" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-800 dark:text-white">{label}</p>
        <p className="truncate text-xs text-slate-500 dark:text-slate-300">{value}</p>
      </div>
    </div>
  );
}

function TaskDetail({
  task,
  onBack,
  onEdit,
}: {
  task: Task;
  onBack: () => void;
  onEdit: () => void;
}) {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-lg font-bold text-slate-900 transition hover:text-slate-600 dark:text-white dark:hover:text-slate-300"
        >
          <ChevronLeft className="h-5 w-5" />
          Back
        </button>
        <button
          onClick={onEdit}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
        >
          <PenLine className="h-4 w-4" />
          Edit
        </button>
      </div>

      {/* info chips */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <InfoChip
          icon={ClipboardList}
          label="Task Name"
          value={task.name}
          className="border-violet-200/70 bg-violet-50 dark:border-violet-500/20 dark:bg-violet-500/10"
        />
        <InfoChip
          icon={CalendarClock}
          label="Starting Date"
          value={task.created}
          className="border-orange-200/70 bg-orange-50 dark:border-orange-500/20 dark:bg-orange-500/10"
        />
        <InfoChip
          icon={CalendarCheck2}
          label="Ending Date"
          value={task.deadline}
          className="border-indigo-200/70 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/10"
        />
        <InfoChip
          icon={ActivitySquare}
          label="Statistic"
          value={STATUS_LABEL[task.status]}
          className="border-amber-200/70 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-500/10"
        />
        <InfoChip
          icon={Flag}
          label="Priority"
          value={task.priority}
          className="border-emerald-200/70 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10"
        />
      </div>

      {/* team members */}
      <div>
        <p className="mb-4 flex items-center gap-1.5 text-lg font-bold text-slate-900 dark:text-white">
          Team Members <ChevronDown className="h-4 w-4" />
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {task.members.map((m, i) => (
            <div
              key={m}
              className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div
                className={cn(
                  "mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br text-lg font-bold text-white",
                  AVATAR_BG[m.charCodeAt(0) % AVATAR_BG.length]
                )}
              >
                {m.split(" ").map((p) => p[0]).join("")}
              </div>
              <p className="mt-3 font-bold text-slate-900 dark:text-white">{m}</p>
              <span
                className={cn(
                  "mt-1.5 inline-flex rounded-full px-3 py-1 text-[11px] font-medium",
                  i === 0
                    ? "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
                    : i % 2 === 0
                      ? "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400"
                      : "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
                )}
              >
                {i === 0 ? "Team Lead" : i % 2 === 0 ? "Designer" : "Developer"}
              </span>
              <div className="mt-4 flex justify-center gap-2.5">
                <button
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white transition hover:scale-110 hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950"
                  aria-label={`Call ${m}`}
                >
                  <Phone className="h-3.5 w-3.5" />
                </button>
                <button
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:scale-110 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  aria-label={`Message ${m}`}
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* note */}
      <div>
        <p className="mb-3 flex items-center gap-1.5 text-lg font-bold text-slate-900 dark:text-white">
          Note <ChevronDown className="h-4 w-4" />
        </p>
        <ul className="space-y-3.5">
          {task.notes.map((n, i) => (
            <li key={i} className="flex gap-3 text-[15px] text-slate-600 dark:text-slate-300">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
              {n}
            </li>
          ))}
        </ul>
      </div>

      {/* feedback */}
      <div>
        <p className="mb-3 flex items-center gap-1.5 text-lg font-bold text-slate-900 dark:text-white">
          Feedback <ChevronDown className="h-4 w-4" />
        </p>
        <ul className="space-y-3.5">
          {task.feedback.map((f, i) => (
            <li key={i} className="flex gap-3 text-[15px] text-slate-600 dark:text-slate-300">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* meeting */}
      {task.meeting && (
        <div>
          <p className="mb-3 flex items-center gap-1.5 text-lg font-bold text-slate-900 dark:text-white">
            Meeting <ChevronDown className="h-4 w-4" />
          </p>
          <p className="text-[15px] text-slate-600 dark:text-slate-300">{task.meeting}</p>
        </div>
      )}
    </div>
  );
}

/* ---------------- page ---------------- */

type View = { kind: "board" } | { kind: "detail"; id: string } | { kind: "form"; id: string | null };

export default function ProjectPage() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [tab, setTab] = useState<TaskStatus>("todo");
  const [view, setView] = useState<View>({ kind: "board" });
  const [menuFor, setMenuFor] = useState<string | null>(null);

  useEffect(() => {
    const h = () => setMenuFor(null);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  const shown = tasks.filter((t) => t.status === tab);

  function saveTask(t: Task) {
    setTasks((list) => {
      const exists = list.some((x) => x.id === t.id);
      return exists ? list.map((x) => (x.id === t.id ? t : x)) : [t, ...list];
    });
    setTab(t.status);
    setView({ kind: "board" });
  }

  function deleteTask(id: string) {
    setTasks((list) => list.filter((t) => t.id !== id));
    setMenuFor(null);
  }

  if (view.kind === "form") {
    const initial = view.id ? tasks.find((t) => t.id === view.id) ?? null : null;
    return <TaskForm initial={initial} onSave={saveTask} onBack={() => setView({ kind: "board" })} />;
  }

  if (view.kind === "detail") {
    const task = tasks.find((t) => t.id === view.id);
    if (task) {
      return (
        <TaskDetail
          task={task}
          onBack={() => setView({ kind: "board" })}
          onEdit={() => setView({ kind: "form", id: task.id })}
        />
      );
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Project</h1>

      {/* tabs + add */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["todo", "ongoing", "complete"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setTab(s)}
              className={cn(
                "rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200",
                tab === s
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              )}
            >
              {STATUS_LABEL[s]}
              <span className="ml-2 text-xs opacity-60">
                {tasks.filter((t) => t.status === s).length}
              </span>
            </button>
          ))}
        </div>
        <button
          onClick={() => setView({ kind: "form", id: null })}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add Tasks
        </button>
      </div>

      {/* board grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((task) => {
          const menu = (
            <CardMenu
              open={menuFor === task.id}
              onToggle={() => setMenuFor(menuFor === task.id ? null : task.id)}
              onView={() => setView({ kind: "detail", id: task.id })}
              onEdit={() => setView({ kind: "form", id: task.id })}
              onDelete={() => deleteTask(task.id)}
              accent={task.accent}
            />
          );

          if (tab === "todo") {
            return (
              <div key={task.id} className="cursor-pointer" onClick={() => setView({ kind: "detail", id: task.id })}>
                <TodoCard task={task} menu={menu}>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex -space-x-2">
                        {task.members.slice(0, 3).map((m) => (
                          <MiniAvatar key={m} name={m} />
                        ))}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setView({ kind: "form", id: task.id });
                        }}
                        className="ml-2 flex h-7 w-7 items-center justify-center rounded-full border border-dashed transition hover:scale-110"
                        style={{ borderColor: task.accent, color: task.accent }}
                        aria-label="Add member"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-white"
                      style={{ background: task.accent }}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  </div>
                </TodoCard>
              </div>
            );
          }

          if (tab === "ongoing") {
            return (
              <div
                key={task.id}
                onClick={() => setView({ kind: "detail", id: task.id })}
                className="animate-fade-up cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-bold text-slate-900 dark:text-white">{task.name}</h3>
                  {menu}
                </div>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-400 dark:text-slate-500">
                  {task.description}
                </p>
                <div className="mt-4 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400 dark:text-slate-500">Created</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{task.created}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 dark:text-slate-500">Team Lead</span>
                    <span className="font-semibold text-violet-600 dark:text-violet-400">{task.teamLead}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 dark:text-slate-500">Deadline</span>
                    <span className="font-semibold text-rose-600 dark:text-rose-400">Jun 12, 2025</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-800 dark:text-white">Team</span>
                  <div className="flex -space-x-2">
                    {task.members.slice(0, 4).map((m) => (
                      <MiniAvatar key={m} name={m} />
                    ))}
                  </div>
                </div>
                <div className="mt-3">
                  <p className="mb-1 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {task.progress}%
                  </p>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${task.progress}%`, background: task.accent }}
                    />
                  </div>
                </div>
              </div>
            );
          }

          // complete
          return (
            <div
              key={task.id}
              onClick={() => setView({ kind: "detail", id: task.id })}
              className="animate-fade-up cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{task.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{task.created}</p>
                </div>
                {menu}
              </div>
              <p className="mb-1 mt-4 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">
                100%
              </p>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full w-full rounded-full" style={{ background: task.accent }} />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {task.members.slice(0, 4).map((m) => (
                    <MiniAvatar key={m} name={m} />
                  ))}
                </div>
                <span
                  className="rounded-full px-3 py-1 text-[11px] font-semibold"
                  style={{ color: task.accent, background: task.accent + "1a" }}
                >
                  Complete
                </span>
              </div>
            </div>
          );
        })}
        {shown.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-400 dark:border-slate-700">
            No tasks in {STATUS_LABEL[tab]} yet. Click “Add Tasks” to create one.
          </div>
        )}
      </div>
    </div>
  );
}
