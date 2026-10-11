import { useEffect, useMemo, useState } from "react";
import { Users, CalendarCheck, UserPlus, UserMinus } from "lucide-react";
import Sidebar, { type Page } from "./components/Sidebar";
import Header from "./components/Header";
import EmployeesPage from "./components/EmployeesPage";
import SalaryPage from "./components/SalaryPage";
import ProfilePage from "./components/ProfilePage";
import ProjectPage from "./components/ProjectPage";
import AttendancePage from "./components/AttendancePage";
import NoticePage from "./components/NoticePage";
import HrTabPage from "./components/HrTabPage";
import MeetingPage from "./components/MeetingPage";
import MessagePage from "./components/MessagePage";
import TicketPage from "./components/TicketPage";
import EmailPage from "./components/EmailPage";
import ReportsPage from "./components/ReportsPage";
import KpiCard from "./components/KpiCard";
import FilterBar from "./components/FilterBar";
import EmployeeTable from "./components/EmployeeTable";
import {
  ChartCard,
  WorkforceTrendChart,
  HiresExitsChart,
  DeptDonutChart,
} from "./components/Charts";
import {
  filterMetrics,
  computeKpis,
  bucketMetrics,
  deptBreakdown,
  fmtNum,
  TODAY,
  type Segment,
} from "./data/hrData";

function pctDelta(cur: number, prev: number): number {
  if (prev === 0) return cur === 0 ? 0 : 100;
  return ((cur - prev) / prev) * 100;
}

export default function App() {
  const [dark, setDark] = useState<boolean>(
    () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState<Page>("overview");
  const [rangeDays, setRangeDays] = useState(30);
  const [segment, setSegment] = useState<Segment>("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const { kpis, prevKpis, trend, donut } = useMemo(() => {
    const current = filterMetrics(rangeDays, segment);
    const previous = filterMetrics(rangeDays, segment, rangeDays);
    return {
      kpis: computeKpis(current),
      prevKpis: computeKpis(previous),
      trend: bucketMetrics(current, rangeDays),
      donut: deptBreakdown(rangeDays),
    };
  }, [rangeDays, segment]);

  const rangeStart = useMemo(() => {
    const d = new Date(TODAY);
    d.setDate(d.getDate() - (rangeDays - 1));
    return d;
  }, [rangeDays]);

  const rangeLabel = `${rangeStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${TODAY.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  const segLabel = segment === "All" ? "All departments" : segment;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        page={page}
        onNavigate={setPage}
      />

      <div className="lg:pl-64">
        <Header
          dark={dark}
          onToggleDark={() => setDark((d) => !d)}
          onOpenMenu={() => setMenuOpen(true)}
          search={search}
          onSearch={setSearch}
        />

        <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
          {page === "meeting" ? (
            <MeetingPage />
          ) : page === "messages" ? (
            <MessagePage />
          ) : page === "email" ? (
            <EmailPage />
          ) : page === "ticket" ? (
            <TicketPage headerSearch={search} />
          ) : page === "projects" ? (
            <ProjectPage />
          ) : page === "employees" ? (
            <EmployeesPage headerSearch={search} />
          ) : page === "salary" ? (
            <SalaryPage headerSearch={search} />
          ) : page === "profile" ? (
            <ProfilePage onBack={() => setPage("employees")} />
          ) : page === "attendance-daily" ? (
            <AttendancePage subPage="daily" headerSearch={search} />
          ) : page === "attendance-monthly" ? (
            <AttendancePage subPage="monthly" headerSearch={search} />
          ) : page === "attendance-leave" ? (
            <AttendancePage subPage="leave" headerSearch={search} />
          ) : page === "attendance-overtime" ? (
            <AttendancePage subPage="overtime" headerSearch={search} />
          ) : page === "attendance-shift" ? (
            <AttendancePage subPage="shift" headerSearch={search} />
          ) : page === "notice" ? (
            <NoticePage />
          ) : page === "hr-job" ? (
            <HrTabPage subPage="job" headerSearch={search} />
          ) : page === "hr-application" ? (
            <HrTabPage subPage="application" headerSearch={search} />
          ) : page === "hr-recruitment" ? (
            <HrTabPage subPage="recruitment" headerSearch={search} />
          ) : page === "reports" ? (
            <ReportsPage />
          ) : (
            <>
          {/* Page heading + filters */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Workforce Overview</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {segLabel} · {rangeLabel}
              </p>
            </div>
            <FilterBar
              rangeDays={rangeDays}
              onRange={setRangeDays}
              segment={segment}
              onSegment={setSegment}
            />
          </div>

          {/* KPI cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Total Employees"
              value={fmtNum(kpis.headcount)}
              icon={Users}
              iconClass="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
              delta={pctDelta(kpis.headcount, prevKpis.headcount)}
              sub="vs. previous period"
              spark={trend.map((t) => t.headcount)}
            />
            <KpiCard
              title="Attendance Rate"
              value={kpis.attendanceRate.toFixed(1) + "%"}
              icon={CalendarCheck}
              iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
              delta={pctDelta(kpis.attendanceRate, prevKpis.attendanceRate)}
              sub="weekday average"
              spark={trend.map((t) => t.attendance)}
            />
            <KpiCard
              title="New Hires"
              value={fmtNum(kpis.hires)}
              icon={UserPlus}
              iconClass="bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400"
              delta={pctDelta(kpis.hires, prevKpis.hires)}
              sub="joined this period"
              spark={trend.map((t) => t.hires)}
            />
            <KpiCard
              title="Attrition Rate"
              value={kpis.attritionRate.toFixed(1) + "%"}
              icon={UserMinus}
              iconClass="bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
              delta={pctDelta(kpis.attritionRate, prevKpis.attritionRate)}
              invert
              sub="of average headcount"
              spark={trend.map((t) => t.exits)}
            />
          </div>

          {/* Charts row 1 */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartCard
              title="Headcount & Attendance Trend"
              subtitle={`${segLabel} · ${rangeLabel}`}
              className="xl:col-span-2"
              right={
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                  Live
                </span>
              }
            >
              <WorkforceTrendChart data={trend} />
            </ChartCard>

            <ChartCard
              title="Headcount by Department"
              subtitle="Snapshot at end of range"
            >
              <DeptDonutChart data={donut} dimOthers={segment} />
            </ChartCard>
          </div>

          {/* Charts row 2 */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartCard
              title="Hires vs Exits"
              subtitle={`Recruiting flow · ${segLabel}`}
              className="xl:col-span-2"
            >
              <HiresExitsChart data={trend} />
            </ChartCard>

            {/* Quick stats panel */}
            <div className="animate-fade-up flex flex-col gap-4">
              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-sm dark:border-slate-800 dark:from-emerald-600 dark:to-teal-700">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-300 dark:text-emerald-100">
                  Net headcount change
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums">
                  {kpis.hires - Math.round((kpis.attritionRate / 100) * kpis.headcount) >= 0 ? "+" : ""}
                  {fmtNum(trend.reduce((s, t) => s + t.hires - t.exits, 0))}
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-emerald-100/80">
                  {fmtNum(kpis.hires)} joined · {fmtNum(trend.reduce((s, t) => s + t.exits, 0))} left
                </p>
              </div>

              <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-bold">Overtime logged</h3>
                <p className="mt-2 text-2xl font-bold tabular-nums">
                  {fmtNum(kpis.overtime)} <span className="text-sm font-medium text-slate-400">hrs</span>
                </p>
                <div className="mt-4 space-y-3">
                  {donut.slice(0, 4).map((d) => {
                    const max = Math.max(...donut.map((x) => x.value), 1);
                    return (
                      <div key={d.dept}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">{d.dept}</span>
                          <span className="font-semibold tabular-nums">{fmtNum(d.value)}</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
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
            </div>
          </div>

          {/* Table */}
          <EmployeeTable segment={segment} search={search} />
            </>
          )}

          <footer className="pb-6 pt-2 text-center text-xs text-slate-400 dark:text-slate-600">
            PulseHR Analytics · Sample data refreshed {TODAY.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </footer>
        </main>
      </div>
    </div>
  );
}
