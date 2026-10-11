import { useMemo, useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../utils/cn";
import {
  EMPLOYEES,
  DEPT_COLORS,
  fmtMoney,
  type Employee,
  type Segment,
} from "../data/hrData";

type SortKey = "name" | "dept" | "status" | "attendance" | "performance" | "salary" | "joined";
type SortDir = "asc" | "desc";

const STATUS_STYLE: Record<Employee["status"], string> = {
  Active: "bg-emerald-50 text-emerald-600 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30",
  Remote: "bg-sky-50 text-sky-600 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-500/30",
  "On Leave": "bg-amber-50 text-amber-600 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30",
};

const AVATAR_BG = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-blue-600",
];

const PAGE_SIZE = 8;

interface Props {
  segment: Segment;
  search: string;
}

export default function EmployeeTable({ segment, search }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [status, setStatus] = useState<"All" | Employee["status"]>("All");
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = EMPLOYEES.filter(
      (e) =>
        (segment === "All" || e.dept === segment) &&
        (status === "All" || e.status === status) &&
        (!q ||
          e.name.toLowerCase().includes(q) ||
          e.role.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q))
    );
    const dir = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortKey) {
        case "name": return dir * a.name.localeCompare(b.name);
        case "dept": return dir * a.dept.localeCompare(b.dept);
        case "status": return dir * a.status.localeCompare(b.status);
        case "attendance": return dir * (a.attendance - b.attendance);
        case "performance": return dir * (a.performance - b.performance);
        case "salary": return dir * (a.salary - b.salary);
        case "joined": return dir * (a.joined.getTime() - b.joined.getTime());
      }
    });
  }, [segment, search, status, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = rows.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  function toggleSort(k: SortKey) {
    if (k === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir("asc");
    }
    setPage(0);
  }

  function Th({ label, k, className }: { label: string; k: SortKey; className?: string }) {
    const active = sortKey === k;
    return (
      <th className={cn("px-4 py-3 text-left", className)}>
        <button
          onClick={() => toggleSort(k)}
          className={cn(
            "group inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide transition",
            active
              ? "text-slate-800 dark:text-white"
              : "text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
          )}
        >
          {label}
          {active ? (
            sortDir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
          ) : (
            <ArrowUpDown className="h-3 w-3 opacity-0 transition group-hover:opacity-60" />
          )}
        </button>
      </th>
    );
  }

  return (
    <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Employee Directory</h3>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
            {rows.length} employee{rows.length === 1 ? "" : "s"}
            {segment !== "All" && ` · ${segment}`}
            {search && ` · matching “${search}”`}
          </p>
        </div>
        <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(["All", "Active", "Remote", "On Leave"] as const).map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(0); }}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                status === s
                  ? "bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <Th label="Employee" k="name" />
              <Th label="Department" k="dept" />
              <Th label="Status" k="status" />
              <Th label="Attendance" k="attendance" />
              <Th label="Perf." k="performance" />
              <Th label="Salary" k="salary" />
              <Th label="Joined" k="joined" />
            </tr>
          </thead>
          <tbody>
            {pageRows.map((e, idx) => (
              <tr
                key={e.id}
                className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white",
                        AVATAR_BG[(e.name.charCodeAt(0) + idx) % AVATAR_BG.length]
                      )}
                    >
                      {e.name.split(" ").map((p) => p[0]).join("")}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{e.name}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{e.role}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: DEPT_COLORS[e.dept] }}
                    />
                    {e.dept}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                      STATUS_STYLE[e.status]
                    )}
                  >
                    {e.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          e.attendance >= 95 ? "bg-emerald-500" : e.attendance >= 91 ? "bg-amber-400" : "bg-rose-500"
                        )}
                        style={{ width: `${e.attendance}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
                      {e.attendance}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "font-semibold tabular-nums",
                      e.performance >= 4.3
                        ? "text-emerald-600 dark:text-emerald-400"
                        : e.performance >= 3.6
                          ? "text-slate-700 dark:text-slate-200"
                          : "text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {e.performance.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400"> / 5</span>
                </td>
                <td className="px-4 py-3 font-medium text-slate-700 tabular-nums dark:text-slate-200">
                  {fmtMoney(e.salary)}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {e.joined.toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                </td>
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">
                  No employees match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Page {safePage + 1} of {pageCount}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:enabled:hover:bg-slate-800"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            disabled={safePage >= pageCount - 1}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition enabled:hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:enabled:hover:bg-slate-800"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
