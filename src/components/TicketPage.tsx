import { useEffect, useMemo, useState } from "react";
import {
  Ticket as TicketIcon,
  FolderOpen,
  Timer,
  TicketCheck,
  X,
  Eye,
  Trash2,
  SendHorizontal,
  MessageSquareText,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  INITIAL_TICKETS,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
  type TicketMessage,
} from "../data/ticketData";
import { EMPLOYEES } from "../data/hrData";
import { Avatar } from "./EmployeesPage";

/* ---------------- stat card ---------------- */

function TicketStatCard({
  label,
  value,
  icon: Icon,
  className,
  iconClass,
}: {
  label: string;
  value: number;
  icon: typeof TicketIcon;
  className: string;
  iconClass: string;
}) {
  return (
    <div
      className={cn(
        "animate-fade-up flex items-center gap-4 rounded-2xl border p-5 transition-transform duration-300 hover:-translate-y-0.5",
        className
      )}
    >
      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-xl bg-white/80 shadow-sm dark:bg-white/10",
          iconClass
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</p>
        <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}

/* ---------------- styling maps ---------------- */

const PRIORITY_CLASS: Record<TicketPriority, string> = {
  High: "text-rose-700 dark:text-rose-400",
  Medium: "text-amber-600 dark:text-amber-400",
  Low: "text-slate-500 dark:text-slate-400",
};

const STATUS_CLASS: Record<TicketStatus, string> = {
  New: "bg-sky-50 text-sky-600 ring-1 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-500/30",
  Open: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30",
  Pending: "bg-amber-50 text-amber-600 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30",
  Resolved: "bg-slate-100 text-slate-500 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
};

const STATUS_DOT: Record<TicketStatus, string> = {
  New: "bg-sky-500",
  Open: "bg-emerald-500",
  Pending: "bg-amber-500",
  Resolved: "bg-slate-400",
};

/* ---------------- add ticket form (screenshot 2) ---------------- */

function TicketFormView({
  onBack,
  onSubmit,
}: {
  onBack: () => void;
  onSubmit: (t: Ticket) => void;
}) {
  const [subject, setSubject] = useState("");
  const [ticketId] = useState(String(145900 + Math.floor(Math.random() * 90)));
  const [assignStaff, setAssignStaff] = useState(EMPLOYEES[0]?.name ?? "");
  const [client, setClient] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("High");
  const [cc, setCc] = useState(EMPLOYEES[1]?.name ?? "");
  const [description, setDescription] = useState("");

  const labelCls = "mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300";
  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Back to tickets"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight">Add Ticket</h1>
      </div>

      <div className="animate-fade-up space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className={labelCls}>Ticket Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Laptop Problem"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Ticket Id</label>
            <input value={ticketId} readOnly className={cn(inputCls, "bg-slate-50 text-slate-500 dark:bg-slate-800/60")} />
          </div>
          <div>
            <label className={labelCls}>Assign Staff</label>
            <select
              value={assignStaff}
              onChange={(e) => setAssignStaff(e.target.value)}
              className={cn(inputCls, "cursor-pointer [&>option]:dark:bg-slate-900")}
            >
              {EMPLOYEES.slice(0, 12).map((e) => (
                <option key={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Client</label>
            <input
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="e.g. IT Support / Payroll Desk"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              className={cn(inputCls, "cursor-pointer [&>option]:dark:bg-slate-900")}
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>CC</label>
            <select
              value={cc}
              onChange={(e) => setCc(e.target.value)}
              className={cn(inputCls, "cursor-pointer [&>option]:dark:bg-slate-900")}
            >
              <option value="">— none —</option>
              {EMPLOYEES.slice(0, 12).map((e) => (
                <option key={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="Describe the issue, what steps you already tried, and any error codes…"
            className={cn(inputCls, "resize-none")}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (!subject.trim()) return;
              onSubmit({
                id: ticketId,
                subject: subject.trim(),
                assignStaff,
                client: client.trim() || "Support Desk",
                createDate: new Date().toLocaleDateString("en-US"),
                lastReply: new Date().toLocaleDateString("en-US"),
                priority,
                status: "New",
                description: description.trim() || "No description provided.",
                cc: cc || undefined,
                thread: description.trim()
                  ? [
                      {
                        id: `t-new-${Date.now()}`,
                        author: client.trim() || "Support Desk",
                        time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
                        text: description.trim(),
                      },
                    ]
                  : [],
              });
            }}
            disabled={!subject.trim()}
            className="rounded-xl bg-slate-900 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition enabled:hover:bg-slate-700 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:enabled:hover:bg-emerald-400"
          >
            Submit
          </button>
          <button
            onClick={onBack}
            className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- ticket detail drawer (necessary addition) ---------------- */

function TicketDrawer({
  ticket,
  onClose,
  onReply,
  onResolve,
}: {
  ticket: Ticket;
  onClose: () => void;
  onReply: (id: string, msg: TicketMessage) => void;
  onResolve: (id: string) => void;
}) {
  const [draft, setDraft] = useState("");

  function sendReply() {
    const text = draft.trim();
    if (!text) return;
    onReply(ticket.id, {
      id: `r-${Date.now()}`,
      author: "Masum Khan",
      time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      text,
      mine: true,
    });
    setDraft("");
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="animate-fade-up fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* header */}
        <div className="flex items-start justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <TicketIcon className="h-4.5 w-4.5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Ticket #{ticket.id}
                </h3>
                <div className="mt-1 flex items-center gap-2">
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", STATUS_CLASS[ticket.status])}>
                    {ticket.status}
                  </span>
                  <span className={cn("text-xs font-bold", PRIORITY_CLASS[ticket.priority])}>
                    {ticket.priority} priority
                  </span>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* body */}
        <div className="flex-1 overflow-y-auto p-5">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{ticket.subject}</h4>
          <p className="mt-2 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
            {ticket.description}
          </p>

          {/* meta grid */}
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            {[
              ["Assigned Staff", ticket.assignStaff],
              ["Client", ticket.client],
              ["Created", ticket.createDate],
              ["Last Reply", ticket.lastReply],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{k}</p>
                <p className="mt-1 font-semibold text-slate-800 dark:text-slate-100">{v}</p>
              </div>
            ))}
          </div>

          {ticket.cc && (
            <p className="mt-3 text-xs text-slate-400">
              CC: <span className="font-semibold text-slate-600 dark:text-slate-300">{ticket.cc}</span>
            </p>
          )}

          {/* actions */}
          {ticket.status !== "Resolved" && (
            <button
              onClick={() => onResolve(ticket.id)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark as Resolved
            </button>
          )}

          {/* thread */}
          <div className="mt-6">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">
              <MessageSquareText className="h-4 w-4" />
              Conversation ({ticket.thread.length})
            </p>
            <div className="space-y-3">
              {ticket.thread.map((m) => (
                <div key={m.id} className="flex gap-2.5">
                  <Avatar name={m.author} />
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl rounded-tl-sm px-3.5 py-2.5",
                      m.mine
                        ? "ml-auto bg-emerald-500 text-white"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    )}
                  >
                    <div className="flex items-baseline gap-2">
                      <span className={cn("text-xs font-bold", m.mine ? "text-emerald-50" : "text-slate-800 dark:text-slate-100")}>
                        {m.mine ? "You" : m.author}
                      </span>
                      <span className={cn("text-[10px]", m.mine ? "text-emerald-100" : "text-slate-400")}>
                        {m.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed">{m.text}</p>
                  </div>
                </div>
              ))}
              {ticket.thread.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-700">
                  No replies yet — start the conversation below.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* reply composer */}
        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendReply();
              }}
              placeholder="Write a reply…"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <button
              onClick={sendReply}
              disabled={!draft.trim()}
              className="rounded-xl bg-slate-900 p-2.5 text-white transition enabled:hover:bg-slate-700 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:enabled:hover:bg-emerald-400"
              aria-label="Send reply"
            >
              <SendHorizontal className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

/* ---------------- main ticket page ---------------- */

export default function TicketPage({ headerSearch }: { headerSearch: string }) {
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [view, setView] = useState<"list" | "form">("list");
  const [openTicketId, setOpenTicketId] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const h = () => setMenuFor(null);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  const stats = useMemo(
    () => ({
      total: tickets.length,
      assigned: tickets.filter((t) => t.assignStaff).length,
      newCount: tickets.filter((t) => t.status === "New").length,
      open: tickets.filter((t) => t.status === "Open").length,
      pending: tickets.filter((t) => t.status === "Pending").length,
    }),
    [tickets]
  );

  const effectiveQuery = (query || headerSearch).trim().toLowerCase();

  const filtered = useMemo(
    () =>
      tickets.filter(
        (t) =>
          (statusFilter === "All" || t.status === statusFilter) &&
          (priorityFilter === "All" || t.priority === priorityFilter) &&
          (!effectiveQuery ||
            t.subject.toLowerCase().includes(effectiveQuery) ||
            t.assignStaff.toLowerCase().includes(effectiveQuery) ||
            t.client.toLowerCase().includes(effectiveQuery) ||
            t.id.includes(effectiveQuery))
      ),
    [tickets, statusFilter, priorityFilter, effectiveQuery]
  );

  const PAGE_SIZE = 10;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const openTicket = tickets.find((t) => t.id === openTicketId) ?? null;

  const selectCls =
    "cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 [&>option]:dark:bg-slate-900";

  if (view === "form") {
    return (
      <TicketFormView
        onBack={() => setView("list")}
        onSubmit={(t) => {
          setTickets((list) => [t, ...list]);
          setView("list");
          setPage(0);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ticket</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Internal support requests & employee help-desk queue
          </p>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TicketStatCard
          label="New Ticket"
          value={stats.newCount}
          icon={TicketIcon}
          className="border-violet-200/70 bg-violet-50 dark:border-violet-500/20 dark:bg-violet-500/10"
          iconClass="text-violet-600 dark:text-violet-400"
        />
        <TicketStatCard
          label="Assigned Ticket"
          value={stats.assigned}
          icon={TicketCheck}
          className="border-orange-200/70 bg-orange-50 dark:border-orange-500/20 dark:bg-orange-500/10"
          iconClass="text-orange-600 dark:text-orange-400"
        />
        <TicketStatCard
          label="Open Ticket"
          value={stats.open}
          icon={FolderOpen}
          className="border-indigo-200/70 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/10"
          iconClass="text-indigo-600 dark:text-indigo-400"
        />
        <TicketStatCard
          label="Pending Ticket"
          value={stats.pending}
          icon={Timer}
          className="border-emerald-200/70 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10"
          iconClass="text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {/* filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          placeholder="Employee Name"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 sm:w-64 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <select
          className={selectCls}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="All">Select Status</option>
          <option>New</option>
          <option>Open</option>
          <option>Pending</option>
          <option>Resolved</option>
        </select>
        <select
          className={selectCls}
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="All">Select Priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <button
          className="rounded-xl bg-slate-900 px-3.5 py-2.5 text-white shadow-sm transition hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          aria-label="Search"
        >
          <Eye className="h-4.5 w-4.5" />
        </button>
        <button
          onClick={() => setView("form")}
          className="ml-auto flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <TicketIcon className="h-4 w-4" />
          Add Ticket
        </button>
      </div>

      {/* table */}
      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                {["Ticket Id", "Ticket Subject", "Assigned staff", "Create Date", "Last Reply", "Priority", "Status", "Action"].map((h) => (
                  <th
                    key={h}
                    className={cn(
                      "px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500",
                      h === "Action" && "text-right"
                    )}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => setOpenTicketId(t.id)}
                  className="cursor-pointer border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40"
                >
                  <td className="px-5 py-3.5 font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                    {t.id}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200">{t.subject}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={t.assignStaff} />
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {t.assignStaff}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 tabular-nums dark:text-slate-300">
                    {t.createDate}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 tabular-nums dark:text-slate-300">
                    {t.lastReply}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("font-bold", PRIORITY_CLASS[t.priority])}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", STATUS_CLASS[t.status])}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[t.status])} />
                      {t.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="relative flex justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuFor(menuFor === t.id ? null : t.id);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        aria-label="Ticket actions"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {menuFor === t.id && (
                        <div className="absolute right-6 top-0 z-20 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenTicketId(t.id);
                              setMenuFor(null);
                            }}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
                          >
                            <Eye className="h-3.5 w-3.5" /> View details
                          </button>
                          {(["Open", "Pending", "Resolved"] as TicketStatus[]).map((s) => (
                            <button
                              key={s}
                              onClick={(e) => {
                                e.stopPropagation();
                                setTickets((list) =>
                                  list.map((x) => (x.id === t.id ? { ...x, status: s } : x))
                                );
                                setMenuFor(null);
                              }}
                              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
                            >
                              <span className={cn("h-2 w-2 rounded-full", STATUS_DOT[s])} />
                              Mark {s.toLowerCase()}
                            </button>
                          ))}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setTickets((list) => list.filter((x) => x.id !== t.id));
                              setMenuFor(null);
                            }}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center text-sm text-slate-400">
                    No tickets match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* pagination */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Showing {filtered.length === 0 ? 0 : safePage * PAGE_SIZE + 1}–
          {Math.min(filtered.length, (safePage + 1) * PAGE_SIZE)} of {filtered.length}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
            className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-600 transition enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:enabled:hover:bg-slate-800"
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            disabled={safePage >= pageCount - 1}
            className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-600 transition enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:enabled:hover:bg-slate-800"
          >
            Next
          </button>
        </div>
      </div>

      {/* detail drawer */}
      {openTicket && (
        <TicketDrawer
          ticket={openTicket}
          onClose={() => setOpenTicketId(null)}
          onReply={(id, msg) => {
            setTickets((list) =>
              list.map((t) =>
                t.id === id
                  ? {
                      ...t,
                      thread: [...t.thread, msg],
                      lastReply: new Date().toLocaleDateString("en-US"),
                      status: t.status === "New" ? "Open" : t.status,
                    }
                  : t
              )
            );
          }}
          onResolve={(id) => {
            setTickets((list) =>
              list.map((t) => (t.id === id ? { ...t, status: "Resolved" } : t))
            );
          }}
        />
      )}
    </div>
  );
}
