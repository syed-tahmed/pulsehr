import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  Plus,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  EMPLOYEES,
  DEPARTMENTS,
  fmtNum,
  fmtMoney,
  type Employee,
  type Segment,
} from "../data/hrData";
import { Avatar, ActionMenu, DeptBadge, StatCard } from "./EmployeesPage";

/* ---------------- helpers ---------------- */

const JOB_TYPES = ["Full Time", "Part Time", "Contract"] as const;
type JobType = (typeof JOB_TYPES)[number];

function jobTypeOf(e: Employee): JobType {
  const h = e.id.charCodeAt(4) + e.id.charCodeAt(5) + e.name.length;
  const r = h % 10;
  return r < 7 ? "Full Time" : r < 9 ? "Part Time" : "Contract";
}

const JOB_STYLE: Record<JobType, string> = {
  "Full Time":
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  "Part Time": "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
  Contract: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
};

function downloadPayslip(e: Employee, salary: number) {
  const month = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const monthly = Math.round(salary / 12);
  const tax = Math.round(monthly * 0.22);
  const pension = Math.round(monthly * 0.05);
  const net = monthly - tax - pension;
  const pad = (l: string, v: string) => `${l.padEnd(24)}${v.padStart(14)}`;
  const text = [
    "PULSEHR — PAYSLIP",
    "=".repeat(40),
    `Employee    : ${e.name}`,
    `Employee ID : ${e.id}`,
    `Role        : ${e.role}`,
    `Department  : ${e.dept}`,
    `Period      : ${month}`,
    "-".repeat(40),
    pad("Gross monthly pay", fmtMoney(monthly)),
    pad("Income tax (22%)", "-" + fmtMoney(tax)),
    pad("Pension (5%)", "-" + fmtMoney(pension)),
    "-".repeat(40),
    pad("NET PAY", fmtMoney(net)),
    "=".repeat(40),
    "This is a system generated payslip.",
  ].join("\n");

  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `payslip-${e.id}-${month.replace(" ", "-")}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------------- add salary modal ---------------- */

function AddSalaryModal({
  employees,
  onClose,
  onSave,
}: {
  employees: Employee[];
  onClose: () => void;
  onSave: (id: string, salary: number) => void;
}) {
  const [empId, setEmpId] = useState(employees[0]?.id ?? "");
  const [amount, setAmount] = useState("");

  const selected = employees.find((e) => e.id === empId);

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
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Salary</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3.5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
              Employee
            </label>
            <select
              className={cn(inputCls, "cursor-pointer [&>option]:dark:bg-slate-800")}
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} · {e.id}
                </option>
              ))}
            </select>
          </div>
          {selected && (
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Current salary:{" "}
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                {fmtMoney(selected.salary)}
              </span>{" "}
              / year
            </p>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
              New annual salary (USD)
            </label>
            <input
              className={inputCls}
              placeholder="e.g. 85000"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (empId && amount) {
                onSave(empId, Number(amount));
                onClose();
              }
            }}
            disabled={!empId || !amount}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow transition enabled:hover:bg-slate-700 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:enabled:hover:bg-emerald-400"
          >
            Save Salary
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

export default function SalaryPage({ headerSearch }: Props) {
  const [employees, setEmployees] = useState<Employee[]>(EMPLOYEES);
  const [nameQuery, setNameQuery] = useState("");
  const [dept, setDept] = useState<Segment>("All");
  const [jobType, setJobType] = useState<"All" | JobType>("All");
  const [entries, setEntries] = useState(10);
  const [page, setPage] = useState(0);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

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

  const payroll = useMemo(
    () => employees.reduce((s, e) => s + e.salary, 0),
    [employees]
  );

  const filtered = useMemo(() => {
    const q = (nameQuery || headerSearch).trim().toLowerCase();
    return employees.filter(
      (e) =>
        (dept === "All" || e.dept === dept) &&
        (jobType === "All" || jobTypeOf(e) === jobType) &&
        (!q ||
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.role.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q))
    );
  }, [employees, nameQuery, headerSearch, dept, jobType]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / entries));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(safePage * entries, safePage * entries + entries);

  function updateSalary(id: string, salary: number) {
    setEmployees((list) => list.map((e) => (e.id === id ? { ...e, salary } : e)));
  }

  function remove(id: string) {
    setEmployees((list) => list.filter((e) => e.id !== id));
    setMenuFor(null);
  }

  const selectCls =
    "cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 [&>option]:dark:bg-slate-900";

  return (
    <div className="space-y-6">
      {/* heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Employee Salary</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Annual payroll {fmtMoney(payroll)} across {employees.length} employees
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add Salary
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
        <select
          className={selectCls}
          value={jobType}
          onChange={(e) => {
            setJobType(e.target.value as typeof jobType);
            setPage(0);
          }}
        >
          <option value="All">Select Job Type</option>
          {JOB_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        {(nameQuery || dept !== "All" || jobType !== "All") && (
          <button
            onClick={() => {
              setNameQuery("");
              setDept("All");
              setJobType("All");
              setPage(0);
            }}
            className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            Clear filters
          </button>
        )}
        <div className="ml-auto flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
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
        </div>
      </div>

      {/* salary table */}
      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                {[
                  "Employee ID",
                  "Employee",
                  "Email",
                  "Role",
                  "Department",
                  "Salary",
                  "Job Type",
                  "Payslip",
                  "Action",
                ].map((h) => (
                  <th
                    key={h}
                    className={cn(
                      "px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500",
                      (h === "Payslip" || h === "Action") && "text-center"
                    )}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((e) => {
                const jt = jobTypeOf(e);
                return (
                  <tr
                    key={e.id}
                    className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                      #{e.id.replace("EMP-", "D")}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={e.name} />
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {e.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{e.email}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{e.role}</td>
                    <td className="px-5 py-3.5">
                      <DeptBadge dept={e.dept} />
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-800 tabular-nums dark:text-white">
                      {fmtNum(e.salary)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                          JOB_STYLE[jt]
                        )}
                      >
                        {jt}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-center">
                        <button
                          onClick={() => downloadPayslip(e, e.salary)}
                          title="Download payslip"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-600 dark:text-slate-400 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                          aria-label={`Download payslip for ${e.name}`}
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-center">
                        <ActionMenu
                          open={menuFor === e.id}
                          onToggle={() => setMenuFor(menuFor === e.id ? null : e.id)}
                          onDelete={() => remove(e.id)}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-14 text-center text-sm text-slate-400">
                    No employees match the current filters.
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
        <AddSalaryModal
          employees={employees}
          onClose={() => setShowAdd(false)}
          onSave={updateSalary}
        />
      )}
    </div>
  );
}
