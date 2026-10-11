import { useEffect, useMemo, useRef, useState } from "react";
import {
  Users,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  MoreVertical,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Phone,
  MessageCircle,
  CircleUserRound,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  EMPLOYEES,
  DEPARTMENTS,
  DEPT_COLORS,
  fmtNum,
  type Employee,
  type Segment,
} from "../data/hrData";

/* ---------------- helpers ---------------- */

const AVATAR_BG = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-blue-600",
];

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold text-white",
        size === "lg" ? "h-20 w-20 text-xl ring-4 ring-slate-100 dark:ring-slate-800" : "h-10 w-10 text-xs",
        AVATAR_BG[name.charCodeAt(0) % AVATAR_BG.length]
      )}
    >
      {name.split(" ").map((p) => p[0]).join("")}
    </div>
  );
}

const CHAT_PASTELS = [
  "bg-violet-50 text-violet-600 hover:bg-violet-100 dark:bg-violet-500/10 dark:text-violet-400 dark:hover:bg-violet-500/20",
  "bg-orange-50 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/10 dark:text-orange-400 dark:hover:bg-orange-500/20",
  "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20",
  "bg-sky-50 text-sky-600 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-400 dark:hover:bg-sky-500/20",
];

export const STATUS_STYLE: Record<Employee["status"], string> = {
  Active: "bg-emerald-50 text-emerald-600 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30",
  Remote: "bg-sky-50 text-sky-600 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-500/30",
  "On Leave": "bg-amber-50 text-amber-600 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30",
};

export function DeptBadge({ dept }: { dept: Employee["dept"] }) {
  const c = DEPT_COLORS[dept];
  return (
    <span
      className="inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold"
      style={{ color: c, background: c + "1a", border: `1px solid ${c}33` }}
    >
      {dept}
    </span>
  );
}

function fmtDate(d: Date) {
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

/* ---------------- stat cards ---------------- */

export function StatCard({
  label,
  value,
  icon: Icon,
  className,
  iconClass,
}: {
  label: string;
  value: number;
  icon: typeof Users;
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
      <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl bg-white/70 shadow-sm dark:bg-white/10", iconClass)}>
        <Icon className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</p>
        <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {fmtNum(value)}
        </p>
      </div>
    </div>
  );
}

/* ---------------- action menu ---------------- */

export function ActionMenu({
  open,
  onToggle,
  onDelete,
}: {
  open: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={cn(
          "rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200",
          open && "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
        )}
        aria-label="Row actions"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
          <button className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60">
            <Eye className="h-3.5 w-3.5" /> View profile
          </button>
          <button className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60">
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- add employee modal ---------------- */

function AddEmployeeModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (e: Employee) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [dept, setDept] = useState<Employee["dept"]>("Engineering");
  const [gender, setGender] = useState<Employee["gender"]>("Male");
  const [phone, setPhone] = useState("");

  function submit() {
    if (!name.trim()) return;
    const [f = "new", l = "hire"] = name.trim().toLowerCase().split(" ");
    onAdd({
      id: `EMP-${1000 + EMPLOYEES.length + Math.floor(Math.random() * 900)}`,
      name: name.trim(),
      role: role.trim() || "New Hire",
      dept,
      status: "Active",
      gender,
      email: `${f}.${l}@pulsehr.io`,
      phone: phone.trim() || "(555) 555-0100",
      attendance: 100,
      performance: 3.5,
      salary: 60000,
      joined: new Date(),
    });
    onClose();
  }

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
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Employee</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3.5">
          <input className={inputCls} placeholder="Full name *" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={inputCls} placeholder="Role / job title" value={role} onChange={(e) => setRole(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <select
              className={cn(inputCls, "cursor-pointer [&>option]:dark:bg-slate-800")}
              value={dept}
              onChange={(e) => setDept(e.target.value as Employee["dept"])}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <select
              className={cn(inputCls, "cursor-pointer [&>option]:dark:bg-slate-800")}
              value={gender}
              onChange={(e) => setGender(e.target.value as Employee["gender"])}
            >
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>
          <input className={inputCls} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!name.trim()}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow transition enabled:hover:bg-slate-700 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:enabled:hover:bg-emerald-400"
          >
            Add Employee
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- page ---------------- */

interface Props {
  headerSearch: string;
}

export default function EmployeesPage({ headerSearch }: Props) {
  const [employees, setEmployees] = useState<Employee[]>(EMPLOYEES);
  const [nameQuery, setNameQuery] = useState("");
  const [status, setStatus] = useState<"All" | Employee["status"]>("All");
  const [dept, setDept] = useState<Segment>("All");
  const [entries, setEntries] = useState(10);
  const [view, setView] = useState<"list" | "grid">("list");
  const [page, setPage] = useState(0);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // close action menu on outside click
  useEffect(() => {
    const h = () => setMenuFor(null);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  const stats = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);
    return {
      total: employees.length,
      recent: employees.filter((e) => e.joined >= cutoff).length,
      male: employees.filter((e) => e.gender === "Male").length,
      female: employees.filter((e) => e.gender === "Female").length,
    };
  }, [employees]);

  const filtered = useMemo(() => {
    const q = (nameQuery || headerSearch).trim().toLowerCase();
    return employees.filter(
      (e) =>
        (status === "All" || e.status === status) &&
        (dept === "All" || e.dept === dept) &&
        (!q ||
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.role.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q))
    );
  }, [employees, nameQuery, headerSearch, status, dept]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / entries));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(safePage * entries, safePage * entries + entries);

  function remove(id: string) {
    setEmployees((list) => list.filter((e) => e.id !== id));
    setMenuFor(null);
  }

  const selectCls =
    "cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 [&>option]:dark:bg-slate-900";

  return (
    <div ref={rootRef} className="space-y-6">
      {/* heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Employees</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage your team directory, roles and departments
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add Employee
        </button>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Employees"
          value={stats.total}
          icon={Users}
          className="border-violet-200/70 bg-violet-50 dark:border-violet-500/20 dark:bg-violet-500/10"
          iconClass="text-violet-600 dark:text-violet-400"
        />
        <StatCard
          label="New Employees (90d)"
          value={stats.recent}
          icon={UserPlus}
          className="border-orange-200/70 bg-orange-50 dark:border-orange-500/20 dark:bg-orange-500/10"
          iconClass="text-orange-600 dark:text-orange-400"
        />
        <StatCard
          label="Male"
          value={stats.male}
          icon={Users}
          className="border-indigo-200/70 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/10"
          iconClass="text-indigo-600 dark:text-indigo-400"
        />
        <StatCard
          label="Female"
          value={stats.female}
          icon={Users}
          className="border-emerald-200/70 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10"
          iconClass="text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {/* filter row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={nameQuery}
            onChange={(e) => {
              setNameQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Employee name"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <select
          className={selectCls}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as typeof status);
            setPage(0);
          }}
        >
          <option value="All">Select Status</option>
          <option>Active</option>
          <option>Remote</option>
          <option>On Leave</option>
        </select>
        <select
          className={selectCls}
          value={dept}
          onChange={(e) => {
            setDept(e.target.value as Segment);
            setPage(0);
          }}
        >
          <option value="All">Select Department</option>
          {DEPARTMENTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        {(nameQuery || status !== "All" || dept !== "All") && (
          <button
            onClick={() => {
              setNameQuery("");
              setStatus("All");
              setDept("All");
              setPage(0);
            }}
            className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* entries + view toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          Show entries
          <select
            className={cn(selectCls, "px-2.5 py-1.5 text-xs")}
            value={entries}
            onChange={(e) => {
              setEntries(Number(e.target.value));
              setPage(0);
            }}
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span className="hidden text-xs text-slate-400 sm:inline dark:text-slate-500">
            · {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(
            [
              { v: "grid", icon: LayoutGrid },
              { v: "list", icon: List },
            ] as const
          ).map(({ v, icon: Icon }) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                "rounded-lg p-2 transition-all",
                view === v
                  ? "bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              )}
              aria-label={v === "grid" ? "Grid view" : "List view"}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      {/* list view */}
      {view === "list" ? (
        <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left dark:border-slate-800">
                  {["Name", "Employee Id", "Phone", "Join Date", "Department", "Status", "Action"].map((h) => (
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
                {pageRows.map((e) => (
                  <tr
                    key={e.id}
                    className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={e.name} />
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">{e.name}</p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">{e.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                      {e.id}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 tabular-nums dark:text-slate-300">{e.phone}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{fmtDate(e.joined)}</td>
                    <td className="px-5 py-3.5">
                      <DeptBadge dept={e.dept} />
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1", STATUS_STYLE[e.status])}>
                        {e.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end">
                        <ActionMenu
                          open={menuFor === e.id}
                          onToggle={() => setMenuFor(menuFor === e.id ? null : e.id)}
                          onDelete={() => remove(e.id)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
                {pageRows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-14 text-center text-sm text-slate-400">
                      No employees match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* grid view */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {pageRows.map((e) => (
            <div
              key={e.id}
              className="animate-fade-up group relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="absolute right-3 top-3">
                <ActionMenu
                  open={menuFor === e.id}
                  onToggle={() => setMenuFor(menuFor === e.id ? null : e.id)}
                  onDelete={() => remove(e.id)}
                />
              </div>
              <div className="flex flex-col items-center pt-2 text-center">
                <Avatar name={e.name} size="lg" />
                <p className="mt-3 text-[15px] font-bold text-slate-900 dark:text-white">
                  {e.name}
                </p>
                <span className="mt-2 inline-flex rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {e.role}
                </span>
              </div>
              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 dark:text-slate-500">Employee id</span>
                  <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                    {e.id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 dark:text-slate-500">Join Date</span>
                  <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                    {e.joined.toLocaleDateString("en-US")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 dark:text-slate-500">Department</span>
                  <span
                    className="font-semibold"
                    style={{ color: DEPT_COLORS[e.dept] }}
                  >
                    {e.dept}
                  </span>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-center gap-3">
                <a
                  href={`tel:${e.phone.replace(/[^\d]/g, "")}`}
                  title={e.phone}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white shadow transition hover:scale-110 hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                  aria-label={`Call ${e.name}`}
                >
                  <Phone className="h-3.5 w-3.5" />
                </a>
                <a
                  href={`mailto:${e.email}`}
                  title={e.email}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110",
                    CHAT_PASTELS[e.name.charCodeAt(1) % CHAT_PASTELS.length]
                  )}
                  aria-label={`Message ${e.name}`}
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
                <button
                  title="View profile"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 transition hover:scale-110 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
                  aria-label={`View ${e.name}'s profile`}
                >
                  <CircleUserRound className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {pageRows.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-400 dark:border-slate-700">
              No employees match the current filters.
            </div>
          )}
        </div>
      )}

      {/* pagination */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Showing {filtered.length === 0 ? 0 : safePage * entries + 1}–
          {Math.min(filtered.length, (safePage + 1) * entries)} of {filtered.length}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:enabled:hover:bg-slate-800"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {Array.from({ length: pageCount }, (_, i) => i)
            .filter((i) => i === 0 || i === pageCount - 1 || Math.abs(i - safePage) <= 1)
            .map((i, idx, arr) => (
              <span key={i} className="flex items-center gap-1.5">
                {idx > 0 && arr[idx - 1] !== i - 1 && (
                  <span className="px-1 text-xs text-slate-400">…</span>
                )}
                <button
                  onClick={() => setPage(i)}
                  className={cn(
                    "h-8 w-8 rounded-lg text-xs font-semibold transition",
                    i === safePage
                      ? "bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950"
                      : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  )}
                >
                  {i + 1}
                </button>
              </span>
            ))}
          <button
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            disabled={safePage >= pageCount - 1}
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:enabled:hover:bg-slate-800"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showAdd && (
        <AddEmployeeModal
          onClose={() => setShowAdd(false)}
          onAdd={(emp) => setEmployees((list) => [emp, ...list])}
        />
      )}
    </div>
  );
}
