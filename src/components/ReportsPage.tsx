import { useMemo, useState } from "react";
import {
  FileSpreadsheet,
  Users,
  Wallet,
  CheckCircle2,
  Plus,
  X,
  Download,
  Clock4,
  CalendarDays,
  TriangleAlert,
  Send,
  Settings2,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { cn } from "../utils/cn";
import {
  EMPLOYEES,
  DEPARTMENTS,
  DEPT_COLORS,
  deptBreakdown,
  fmtMoney,
} from "../data/hrData";

/* ============================================================
   Types + seeded series
============================================================ */

type ReportType = "Payroll" | "Attendance" | "Workforce" | "Performance";
type ReportPeriod = "This Month" | "Last Month" | "This Quarter";
type ReportStatus = "Processing" | "Ready";

interface GeneratedReport {
  id: string;
  name: string;
  type: ReportType;
  department: string;
  period: ReportPeriod;
  format: "CSV" | "PDF";
  createdAt: string;
  status: ReportStatus;
}

const MONTHS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];

/* deterministic payroll trend */
const PAYROLL_TREND = MONTHS.map((m, i) => ({
  month: m,
  payroll: 340 + Math.round(Math.sin(i * 1.4) * 24) + i * 9, // K USD
  overtime: 12 + Math.round(Math.abs(Math.cos(i * 1.1)) * 9),
}));

/* donut: share of employees by status */
function statusDonut() {
  const counts: Record<string, number> = {};
  for (const e of EMPLOYEES) counts[e.status] = (counts[e.status] ?? 0) + 1;
  const meta: Record<string, string> = {
    Active: "#10b981",
    Remote: "#0ea5e9",
    "On Leave": "#f59e0b",
  };
  return Object.entries(counts).map(([name, value]) => ({
    name,
    value,
    color: meta[name] ?? "#94a3b8",
  }));
}

/* ============================================================
   Stat card
============================================================ */

function ReportStatCard({
  label,
  value,
  sub,
  icon: Icon,
  className,
  iconClass,
}: {
  label: string;
  value: string;
  sub: string;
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
      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-xl bg-white/80 shadow-sm dark:bg-white/10",
          iconClass
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {value}
        </p>
        <p className={cn("text-[11px] font-semibold", sub.startsWith("+") || sub.startsWith("▲") ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500")}>
          {sub}
        </p>
      </div>
    </div>
  );
}

/* tooltip for charts */
function ChartTip({
  active,
  label,
  payload,
}: {
  active?: boolean;
  label?: string;
  payload?: any[];
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur dark:border-slate-700 dark:bg-slate-800/95">
      <p className="mb-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 py-0.5 text-xs">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload?.color || p.stroke }} />
          <span className="text-slate-500 dark:text-slate-400">{p.name}</span>
          <span className="ml-auto pl-4 font-semibold tabular-nums text-slate-800 dark:text-slate-100">
            {p.name.toLowerCase().includes("payroll") ? `$${p.value}k` : p.value}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   CSV utilities
============================================================ */

function deptStats(dept: string) {
  const list = dept === "All" ? EMPLOYEES : EMPLOYEES.filter((e) => e.dept === dept);
  const salary = list.reduce((s, e) => s + e.salary, 0);
  const att = list.reduce((s, e) => s + e.attendance, 0) / Math.max(1, list.length);
  const perf = list.reduce((s, e) => s + e.performance, 0) / Math.max(1, list.length);
  return { count: list.length, salary, att, perf, list };
}

function buildCsv(r: GeneratedReport): string {
  const stats = deptStats(r.department);
  switch (r.type) {
    case "Payroll": {
      const rows = [
        ["Department", deptRow(r.department)],
        ["Period", r.period],
        ["Report", `${r.type} Summary`],
        ["Generated", r.createdAt],
        [],
        ["Employee", "Role", "Department", "Salary", "Attendance %"],
        ...stats.list.map((e) => [e.name, e.role, e.dept, e.salary, e.attendance]),
      ];
      return rowsToCsv(rows);
    }
    case "Attendance":
      return rowsToCsv([
        ["Period", r.period],
        ["Employee", "Present Days", "Absent Days", "Attendance %"],
        ...stats.list.map((e) => [e.name, 23, e.attendance >= 92 ? 2 : 4, e.attendance]),
      ]);
    case "Performance":
      return rowsToCsv([
        ["Period", r.period],
        ["Employee", "Department", "Performance (1-5)", "Salary"],
        ...stats.list.map((e) => [e.name, e.dept, e.performance, e.salary]),
      ]);
    default:
      return rowsToCsv([
        ["Department", deptRow(r.department)],
        ["Headcount", stats.count],
        ["Total Annual Salary", stats.salary],
        ["Average Attendance %", stats.att.toFixed(1)],
        ["Average Performance", stats.perf.toFixed(1)],
      ]);
  }
}

function deptRow(dept: string) {
  return dept === "All" ? "All Departments" : dept;
}

function rowsToCsv(rows: (string | number)[][]) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "");
          return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    )
    .join("\n");
}

function downloadCsv(r: GeneratedReport) {
  const csv = buildCsv(r);
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${r.type.toLowerCase()}-report-${r.department.replace(/\s+/g, "-").toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ============================================================
   Generate Report Modal
============================================================ */

function GenerateReportModal({
  onClose,
  onGenerate,
}: {
  onClose: () => void;
  onGenerate: (r: GeneratedReport) => void;
}) {
  const [type, setType] = useState<ReportType>("Payroll");
  const [dept, setDept] = useState<string>("All");
  const [period, setPeriod] = useState<ReportPeriod>("This Month");
  const [format, setFormat] = useState<"CSV" | "PDF">("CSV");

  const inputCls =
    "w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 [&>option]:dark:bg-slate-900";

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
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <Settings2 className="h-5 w-5 text-emerald-500" />
            Generate Report
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-500">Report Type</label>
            <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as ReportType)}>
              <option>Payroll</option>
              <option>Attendance</option>
              <option>Workforce</option>
              <option>Performance</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-500">Department</label>
              <select className={inputCls} value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-500">Period</label>
              <select className={inputCls} value={period} onChange={(e) => setPeriod(e.target.value as ReportPeriod)}>
                <option>This Month</option>
                <option>Last Month</option>
                <option>This Quarter</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-500">Export Format</label>
            <div className="grid grid-cols-2 gap-2">
              {(["CSV", "PDF"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={cn(
                    "rounded-xl border px-4 py-2.5 text-sm font-bold transition",
                    format === f
                      ? f === "CSV"
                        ? "border-emerald-400 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-400 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "border-rose-300 bg-rose-50 text-rose-600 ring-1 ring-rose-300 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/40"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            onClick={() => {
              onGenerate({
                id: `rep-${Date.now()}`,
                name: `${type} ${dept === "All" ? "Summary" : dept + " Report"}`,
                type,
                department: dept,
                period,
                format,
                createdAt: "Now",
                status: "Processing",
              });
              onClose();
            }}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            <Send className="h-3.5 w-3.5" />
            Generate
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Reports Page
============================================================ */

export default function ReportsPage() {
  const [reports, setReports] = useState<GeneratedReport[]>([
    {
      id: "rep-1",
      name: "Payroll August Summary",
      type: "Payroll",
      department: "All",
      period: "This Month",
      format: "CSV",
      createdAt: "Aug 14, 09:02",
      status: "Ready",
    },
    {
      id: "rep-2",
      name: "Attendance Engineering Report",
      type: "Attendance",
      department: "Engineering",
      period: "This Month",
      format: "CSV",
      createdAt: "Aug 12, 14:30",
      status: "Ready",
    },
    {
      id: "rep-3",
      name: "Workforce Quarterly Survey",
      type: "Workforce",
      department: "All",
      period: "This Quarter",
      format: "PDF",
      createdAt: "Aug 08, 11:17",
      status: "Ready",
    },
    {
      id: "rep-4",
      name: "Performance Design Report",
      type: "Performance",
      department: "Design",
      period: "Last Month",
      format: "CSV",
      createdAt: "Aug 05, 16:44",
      status: "Ready",
    },
  ]);
  const [typeTab, setTypeTab] = useState<"All" | ReportType>("All");
  const [deptSel, setDeptSel] = useState<string>("All");
  const [showGenerate, setShowGenerate] = useState(false);

  const donut = useMemo(statusDonut, []);
  const headcount = useMemo(() => deptBreakdown(30).map((d) => ({ dept: d.dept, value: d.value, color: DEPT_COLORS[d.dept] })), []);
  const avgAttendance = useMemo(() => {
    const total = EMPLOYEES.reduce((s, e) => s + e.attendance, 0);
    return total / EMPLOYEES.length;
  }, []);
  const payrollMonthly = useMemo(() => EMPLOYEES.reduce((s, e) => s + e.salary, 0) / 12, []);

  const filtered = reports.filter((r) => typeTab === "All" || r.type === typeTab);

  function addReport(r: GeneratedReport) {
    setReports((list) => [r, ...list]);
    // processing -> ready pipeline
    setTimeout(() => {
      setReports((list) => list.map((x) => (x.id === r.id ? { ...x, status: "Ready", createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " + new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) } : x)));
    }, 2200);
  }

  const TYPE_BADGE: Record<ReportType, string> = {
    Payroll: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    Attendance: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
    Workforce: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    Performance: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  };

  const AVG_PERF = EMPLOYEES.reduce((s, e) => s + e.performance, 0) / EMPLOYEES.length;

  return (
    <div className="space-y-6">
      {/* heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Generate, preview and export HR reports across the organization
          </p>
        </div>
        <button
          onClick={() => setShowGenerate(true)}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Generate Report
        </button>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ReportStatCard
          label="Total Reports"
          value={String(reports.length + 96)}
          sub="+12 this month"
          icon={FileSpreadsheet}
          className="border-violet-200/70 bg-violet-50 dark:border-violet-500/20 dark:bg-violet-500/10"
          iconClass="text-violet-600 dark:text-violet-400"
        />
        <ReportStatCard
          label="Monthly Payroll"
          value={fmtMoney(Math.round(payrollMonthly))}
          sub="+4.2% vs last month"
          icon={Wallet}
          className="border-orange-200/70 bg-orange-50 dark:border-orange-500/20 dark:bg-orange-500/10"
          iconClass="text-orange-600 dark:text-orange-400"
        />
        <ReportStatCard
          label="Avg Attendance"
          value={avgAttendance.toFixed(1) + "%"}
          sub="+0.8% vs last month"
          icon={Users}
          className="border-indigo-200/70 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/10"
          iconClass="text-indigo-600 dark:text-indigo-400"
        />
        <ReportStatCard
          label="Avg Performance"
          value={AVG_PERF.toFixed(1) + "/5"}
          sub="Across 64 employees"
          icon={CheckCircle2}
          className="border-emerald-200/70 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10"
          iconClass="text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {/* charts row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* payroll trend */}
        <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Payroll & Overtime Trend
              </h3>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                Monthly payroll cost (k USD) with overtime volume
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              FY 2025
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={PAYROLL_TREND} margin={{ top: 6, right: 4, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 6" stroke="currentColor" className="text-slate-200 dark:text-slate-700/60" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis yAxisId="left" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={(v: number) => `$${v}k`} />
                <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip content={<ChartTip />} cursor={{ fill: "rgba(148,163,184,0.12)" }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar yAxisId="left" dataKey="payroll" name="Payroll cost" fill="#10b981" radius={[5, 5, 0, 0]} animationDuration={700} maxBarSize={30} />
                <Line yAxisId="right" type="monotone" dataKey="overtime" name="Overtime hrs" stroke="#0ea5e9" strokeWidth={2.5} dot={false} strokeDasharray="5 4" animationDuration={700} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* workforce donut */}
        <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Workforce Mix</h3>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
            Active / Remote / On-leave share
          </p>
          <div className="relative h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<ChartTip />} />
                <Pie
                  data={donut}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="65%"
                  outerRadius="92%"
                  paddingAngle={3}
                  cornerRadius={6}
                  animationDuration={700}
                >
                  {donut.map((d) => (
                    <Cell key={d.name} fill={d.color} stroke="none" style={{ outline: "none" }} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {EMPLOYEES.length}
              </p>
              <p className="text-xs text-slate-400">employees</p>
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {donut.map((d) => {
              const total = donut.reduce((s, x) => s + x.value, 0);
              return (
                <div key={d.name} className="flex items-center gap-2.5 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-slate-500 dark:text-slate-400">{d.name}</span>
                  <span className="ml-auto font-bold tabular-nums text-slate-800 dark:text-slate-200">
                    {d.value} · {Math.round((d.value / total) * 100)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* second charts row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* headcount bars */}
        <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Headcount by Department</h3>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Current month snapshot</p>
          <div className="mt-5 space-y-4">
            {headcount.map((d) => {
              const max = Math.max(...headcount.map((x) => x.value));
              return (
                <div key={d.dept}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">{d.dept}</span>
                    <span className="font-bold tabular-nums text-slate-800 dark:text-slate-100">{d.value}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${(d.value / max) * 100}%`, background: d.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* insights card */}
        <div className="animate-fade-up rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-sm dark:border-slate-800">
          <h3 className="text-sm font-bold">Insights</h3>
          <div className="mt-4 space-y-4">
            {[
              {
                icon: TriangleAlert,
                label: "Engineering overtime is up 18% QoQ — review sprint planning load.",
                tint: "text-amber-300",
              },
              {
                icon: CheckCircle2,
                label: "Design team hits 97.2% attendance — highest in company.",
                tint: "text-emerald-300",
              },
              {
                icon: Clock4,
                label: "3 high-priority tickets pending > 5 days (IT Support desk).",
                tint: "text-rose-300",
              },
              {
                icon: CalendarDays,
                label: "6 performance reviews scheduled for next week.",
                tint: "text-sky-300",
              },
            ].map((x, i) => (
              <div key={i} className="flex gap-3 rounded-xl bg-white/5 p-3.5">
                <x.icon className={cn("mt-0.5 h-4 w-4 shrink-0", x.tint)} />
                <p className="text-xs leading-relaxed text-slate-200">{x.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* type tabs + table */}
      <div className="flex flex-wrap items-center gap-2">
        {(["All", "Payroll", "Attendance", "Workforce", "Performance"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTypeTab(t)}
            className={cn(
              "rounded-xl px-4 py-2 text-xs font-bold transition-all",
              typeTab === t
                ? "bg-slate-900 text-white shadow dark:bg-emerald-500 dark:text-slate-950"
                : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
            )}
          >
            {t}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <select
            value={deptSel}
            onChange={(e) => setDeptSel(e.target.value)}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 [&>option]:dark:bg-slate-900"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
              {["Report Name", "Type", "Department", "Period", "Created", "Format", "Status", "Download"].map((h) => (
                <th
                  key={h}
                  className={cn(
                    "px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500",
                    h === "Download" && "text-center"
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered
              .filter((r) => deptSel === "All" || r.department === deptSel || (deptSel !== "All" && r.department === "All"))
              .map((r) => (
                <tr key={r.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        <FileSpreadsheet className="h-4.5 w-4.5" />
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", TYPE_BADGE[r.type])}>
                      {r.type}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{deptRow(r.department)}</td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.period}</td>
                  <td className="px-5 py-3.5 text-slate-500 tabular-nums dark:text-slate-400">{r.createdAt}</td>
                  <td className="px-5 py-3.5">
                    <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-bold", r.format === "PDF" ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400" : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400")}>
                      {r.format}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold", r.status === "Ready" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400")}>
                      {r.status === "Processing" && <Clock4 className="h-3.5 w-3.5 animate-pulse" />}
                      {r.status === "Ready" && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-center">
                      <button
                        onClick={() => r.status === "Ready" && downloadCsv(r)}
                        disabled={r.status !== "Ready"}
                        className={cn(
                          "rounded-lg p-2 transition",
                          r.status === "Ready"
                            ? "text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                            : "cursor-not-allowed text-slate-300 dark:text-slate-700"
                        )}
                        title={`Download ${r.format}`}
                      >
                        <Download className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showGenerate && <GenerateReportModal onClose={() => setShowGenerate(false)} onGenerate={addReport} />}
    </div>
  );
}
