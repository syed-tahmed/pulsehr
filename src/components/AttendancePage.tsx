import { useEffect, useMemo, useState } from "react";
import {
  Clock,
  LogOut as LogOutIcon,
  Hourglass,
  TrendingUp,
  Search,
  Plus,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  X,
  Users,
  Timer,
  AlertCircle,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  INITIAL_DAILY_ATTENDANCE,
  INITIAL_MONTHLY_ATTENDANCE,
  INITIAL_LEAVES,
  INITIAL_OVERTIME,
  INITIAL_SHIFTS,
  type DailyRecord,
  type MonthlyRecord,
  type LeaveRecord,
  type OvertimeRecord,
  type ShiftRecord,
} from "../data/attendanceData";
import { EMPLOYEES } from "../data/hrData";
import { Avatar } from "./EmployeesPage";

export type AttendanceSubPage =
  | "daily"
  | "monthly"
  | "leave"
  | "overtime"
  | "shift";

interface Props {
  subPage: AttendanceSubPage;
  headerSearch: string;
}

/* ---------------- Stat Cards ---------------- */

function DailyStatCard({
  label,
  value,
  icon: Icon,
  className,
  iconClass,
}: {
  label: string;
  value: string;
  icon: typeof Clock;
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
        <Icon className="h-6 w-6" strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {value}
        </p>
        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
    </div>
  );
}

function StatCardSimple({
  label,
  value,
  icon: Icon,
  className,
  iconClass,
}: {
  label: string;
  value: number | string;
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
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{label}</p>
        <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}

/* ---------------- Action Menu ---------------- */

function RowActionMenu({
  open,
  onToggle,
  onAction,
  onDelete,
  toggleLabel = "Toggle Status",
}: {
  open: boolean;
  onToggle: () => void;
  onAction: () => void;
  onDelete: () => void;
  toggleLabel?: string;
}) {
  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        aria-label="Row actions"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAction();
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> {toggleLabel}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <XCircle className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Add Modals ---------------- */

function AddLeaveModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (rec: LeaveRecord) => void;
}) {
  const [empName, setEmpName] = useState(EMPLOYEES[0]?.name ?? "");
  const [leaveType, setLeaveType] = useState<LeaveRecord["leaveType"]>("Casual Leave");
  const [from, setFrom] = useState("16-03-2025");
  const [to, setTo] = useState("20-03-2025");
  const [days, setDays] = useState(4);
  const [type, setType] = useState<LeaveRecord["type"]>("Un Paid");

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
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Leave Request</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Employee</label>
            <select className={inputCls} value={empName} onChange={(e) => setEmpName(e.target.value)}>
              {EMPLOYEES.map((e) => (
                <option key={e.id} value={e.name}>{e.name} ({e.id})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Leave Type</label>
            <select className={inputCls} value={leaveType} onChange={(e) => setLeaveType(e.target.value as any)}>
              <option>Casual Leave</option>
              <option>Sick Leave</option>
              <option>Annual Leave</option>
              <option>Maternity Leave</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">From</label>
              <input className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">To</label>
              <input className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Total Days</label>
              <input type="number" className={inputCls} value={days} onChange={(e) => setDays(Number(e.target.value))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Pay Type</label>
              <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as any)}>
                <option>Un Paid</option>
                <option>Paid</option>
              </select>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            onClick={() => {
              const matched = EMPLOYEES.find((e) => e.name === empName);
              onAdd({
                id: `#UD${Math.floor(Math.random() * 80) + 20}`,
                empId: matched?.id ?? "EMP-1001",
                name: empName,
                leaveType,
                from,
                to,
                days,
                type,
                status: "Approved",
              });
              onClose();
            }}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow dark:bg-emerald-500 dark:text-slate-950"
          >
            Submit Leave
          </button>
        </div>
      </div>
    </div>
  );
}

function AddOvertimeModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (rec: OvertimeRecord) => void;
}) {
  const [empName, setEmpName] = useState(EMPLOYEES[0]?.name ?? "");
  const [dept, setDept] = useState("UI/UX Designer");
  const [hours, setHours] = useState("40h");
  const [days, setDays] = useState(10);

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
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Overtime Log</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Employee</label>
            <select className={inputCls} value={empName} onChange={(e) => setEmpName(e.target.value)}>
              {EMPLOYEES.map((e) => (
                <option key={e.id} value={e.name}>{e.name} ({e.id})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Department / Role</label>
            <input className={inputCls} value={dept} onChange={(e) => setDept(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Total Days</label>
              <input type="number" className={inputCls} value={days} onChange={(e) => setDays(Number(e.target.value))} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Working Hours</label>
              <input className={inputCls} value={hours} onChange={(e) => setHours(e.target.value)} placeholder="e.g. 60h" />
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            onClick={() => {
              const matched = EMPLOYEES.find((e) => e.name === empName);
              onAdd({
                id: `#UD${Math.floor(Math.random() * 80) + 20}`,
                empId: matched?.id ?? "EMP-1001",
                name: empName,
                date: "16-03-2025",
                department: dept,
                totalDays: days,
                workingHours: hours,
                type: "Paid",
                status: "Approved",
              });
              onClose();
            }}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow dark:bg-emerald-500 dark:text-slate-950"
          >
            Submit Overtime
          </button>
        </div>
      </div>
    </div>
  );
}

function AddShiftModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (rec: ShiftRecord) => void;
}) {
  const [empName, setEmpName] = useState(EMPLOYEES[0]?.name ?? "");
  const [fri, setFri] = useState<"Day" | "Night" | "Off">("Off");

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
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Assign Shift Schedule</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Employee</label>
            <select className={inputCls} value={empName} onChange={(e) => setEmpName(e.target.value)}>
              {EMPLOYEES.map((e) => (
                <option key={e.id} value={e.name}>{e.name} ({e.id})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Friday Schedule</label>
            <select className={inputCls} value={fri} onChange={(e) => setFri(e.target.value as any)}>
              <option value="Off">Off (Standard)</option>
              <option value="Day">Day Shift</option>
              <option value="Night">Night Shift</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            onClick={() => {
              const matched = EMPLOYEES.find((e) => e.name === empName);
              onAdd({
                id: `#UD${Math.floor(Math.random() * 80) + 20}`,
                empId: matched?.id ?? "EMP-1001",
                name: empName,
                sun: "Day",
                mon: "Day",
                tue: "Day",
                wed: "Day",
                thur: "Day",
                fri,
                weekly: fri === "Off" ? "6 Day" : "7 Day",
              });
              onClose();
            }}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow dark:bg-emerald-500 dark:text-slate-950"
          >
            Save Shift
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Main Attendance Component ---------------- */

export default function AttendancePage({ subPage, headerSearch }: Props) {
  const [daily, setDaily] = useState<DailyRecord[]>(INITIAL_DAILY_ATTENDANCE);
  const [monthly, setMonthly] = useState<MonthlyRecord[]>(INITIAL_MONTHLY_ATTENDANCE);
  const [leaves, setLeaves] = useState<LeaveRecord[]>(INITIAL_LEAVES);
  const [overtime, setOvertime] = useState<OvertimeRecord[]>(INITIAL_OVERTIME);
  const [shifts, setShifts] = useState<ShiftRecord[]>(INITIAL_SHIFTS);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [menuFor, setMenuFor] = useState<string | null>(null);

  const [showAddLeave, setShowAddLeave] = useState(false);
  const [showAddOvertime, setShowAddOvertime] = useState(false);
  const [showAddShift, setShowAddShift] = useState(false);

  useEffect(() => {
    const h = () => setMenuFor(null);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  const title = useMemo(() => {
    switch (subPage) {
      case "daily": return "Daily Attendance";
      case "monthly": return "Monthly Attendance";
      case "leave": return "Leaves";
      case "overtime": return "Over- Time";
      case "shift": return "Shift";
    }
  }, [subPage]);

  const selectCls =
    "cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 [&>option]:dark:bg-slate-900";

  // Filter Bar common rendering
  function renderFilterBar(extraButton?: React.ReactNode) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={subPage === "leave" ? "Employee ID" : "Employee Name"}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <select
          className={selectCls}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">{subPage === "leave" ? "Leave Type" : "Select Status"}</option>
          {subPage === "leave" ? (
            <>
              <option value="Casual Leave">Casual Leave</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Annual Leave">Annual Leave</option>
            </>
          ) : (
            <>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Approved">Approved</option>
              <option value="Reject">Reject</option>
            </>
          )}
        </select>
        <select
          className={selectCls}
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="All">Select Priority</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button
          className="rounded-xl bg-slate-900 p-2.5 text-white shadow-sm transition hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          aria-label="Search filter"
        >
          <Search className="h-4.5 w-4.5" />
        </button>
        <div className="ml-auto flex items-center gap-3">
          {extraButton}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <select className={cn(selectCls, "py-2 text-xs")}>
              <option>All</option>
              <option>This Week</option>
              <option>This Month</option>
            </select>
          </div>
        </div>
      </div>
    );
  }

  const effectiveQuery = (query || headerSearch).trim().toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor real-time employee attendance records and leave requests
          </p>
        </div>
      </div>

      {/* ----------------- SubView: DAILY ----------------- */}
      {subPage === "daily" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DailyStatCard
              label="Average Working Hours"
              value="05:30 Hours"
              icon={TrendingUp}
              className="border-violet-200/70 bg-violet-50 dark:border-violet-500/20 dark:bg-violet-500/10"
              iconClass="text-violet-600 dark:text-violet-400"
            />
            <DailyStatCard
              label="check In Time"
              value="09:00 (GMT+6)"
              icon={Clock}
              className="border-orange-200/70 bg-orange-50 dark:border-orange-500/20 dark:bg-orange-500/10"
              iconClass="text-orange-600 dark:text-orange-400"
            />
            <DailyStatCard
              label="Check Out Time"
              value="15:25 (GMT+6)"
              icon={LogOutIcon}
              className="border-indigo-200/70 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/10"
              iconClass="text-indigo-600 dark:text-indigo-400"
            />
            <DailyStatCard
              label="Average Break Time"
              value="50 Minute"
              icon={Hourglass}
              className="border-orange-200/70 bg-orange-50/70 dark:border-orange-500/20 dark:bg-orange-500/10"
              iconClass="text-amber-600 dark:text-amber-400"
            />
          </div>

          {renderFilterBar()}

          <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                    {["Employee ID", "Employee", "Clock In", "Clock Out", "Working Hours", "Shift", "Status", "Action"].map((h) => (
                      <th key={h} className={cn("px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500", h === "Action" && "text-right")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {daily
                    .filter((r) =>
                      (!effectiveQuery || r.name.toLowerCase().includes(effectiveQuery) || r.id.toLowerCase().includes(effectiveQuery)) &&
                      (statusFilter === "All" || r.status === statusFilter)
                    )
                    .map((r) => (
                      <tr key={r.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5 font-semibold text-slate-500 dark:text-slate-400">{r.id}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={r.name} />
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</span>
                          </div>
                        </td>
                        <td className={cn("px-5 py-3.5 tabular-nums", r.clockIn === "-" ? "text-rose-500 font-bold" : "text-slate-600 dark:text-slate-300")}>{r.clockIn}</td>
                        <td className={cn("px-5 py-3.5 tabular-nums", r.clockOut === "-" ? "text-rose-500 font-bold" : "text-slate-600 dark:text-slate-300")}>{r.clockOut}</td>
                        <td className={cn("px-5 py-3.5 tabular-nums", r.workingHours === "-" ? "text-rose-500 font-bold" : "text-slate-600 dark:text-slate-300")}>{r.workingHours}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.shift}</td>
                        <td className="px-5 py-3.5">
                          <span className={cn("font-bold", r.status === "Present" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end">
                            <RowActionMenu
                              open={menuFor === r.id}
                              onToggle={() => setMenuFor(menuFor === r.id ? null : r.id)}
                              onAction={() => {
                                setDaily((list) =>
                                  list.map((item) =>
                                    item.id === r.id
                                      ? {
                                          ...item,
                                          status: item.status === "Present" ? "Absent" : "Present",
                                          clockIn: item.status === "Present" ? "-" : "09:00 (GMT+6)",
                                          clockOut: item.status === "Present" ? "-" : "15:17 (GMT+6)",
                                          workingHours: item.status === "Present" ? "-" : "6h 17m",
                                        }
                                      : item
                                  )
                                );
                                setMenuFor(null);
                              }}
                              onDelete={() => {
                                setDaily((list) => list.filter((item) => item.id !== r.id));
                                setMenuFor(null);
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SubView: MONTHLY ----------------- */}
      {subPage === "monthly" && (
        <>
          {renderFilterBar()}

          <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                    {["Employee ID", "Employee", "Working Days", "Present Day", "Absent Day", "Shift", "Types", "Action"].map((h) => (
                      <th key={h} className={cn("px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500", h === "Action" && "text-right")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthly
                    .filter((r) => !effectiveQuery || r.name.toLowerCase().includes(effectiveQuery) || r.id.toLowerCase().includes(effectiveQuery))
                    .map((r) => (
                      <tr key={r.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5 font-semibold text-slate-500 dark:text-slate-400">{r.id}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={r.name} />
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-medium tabular-nums text-slate-700 dark:text-slate-300">{r.workingDays}</td>
                        <td className="px-5 py-3.5 font-medium tabular-nums text-slate-700 dark:text-slate-300">{r.presentDays}</td>
                        <td className="px-5 py-3.5 font-medium tabular-nums text-slate-700 dark:text-slate-300">{r.absentDays}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.shift}</td>
                        <td className="px-5 py-3.5">
                          <span className={cn("font-bold", r.type === "Paid" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                            {r.type}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end">
                            <RowActionMenu
                              open={menuFor === r.id}
                              onToggle={() => setMenuFor(menuFor === r.id ? null : r.id)}
                              onAction={() => {
                                setMonthly((list) =>
                                  list.map((item) => (item.id === r.id ? { ...item, type: item.type === "Paid" ? "Unpaid" : "Paid" } : item))
                                );
                                setMenuFor(null);
                              }}
                              onDelete={() => {
                                setMonthly((list) => list.filter((item) => item.id !== r.id));
                                setMenuFor(null);
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SubView: LEAVES ----------------- */}
      {subPage === "leave" && (
        <>
          {renderFilterBar(
            <button
              onClick={() => setShowAddLeave(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-4 w-4" />
              Add Leave
            </button>
          )}

          <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                    {["Employee ID", "Employee", "Type Leave", "From", "To", "Day", "Types", "Status", "Action"].map((h) => (
                      <th key={h} className={cn("px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500", h === "Action" && "text-right")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leaves
                    .filter((r) =>
                      (!effectiveQuery || r.name.toLowerCase().includes(effectiveQuery) || r.id.toLowerCase().includes(effectiveQuery)) &&
                      (statusFilter === "All" || r.leaveType === statusFilter || r.status === statusFilter)
                    )
                    .map((r) => (
                      <tr key={r.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5 font-semibold text-slate-500 dark:text-slate-400">{r.id}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={r.name} />
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.leaveType}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.from}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.to}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.days} Day</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.type}</td>
                        <td className="px-5 py-3.5">
                          <span className={cn("font-bold", r.status === "Approved" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end">
                            <RowActionMenu
                              open={menuFor === r.id}
                              onToggle={() => setMenuFor(menuFor === r.id ? null : r.id)}
                              onAction={() => {
                                setLeaves((list) =>
                                  list.map((item) => (item.id === r.id ? { ...item, status: item.status === "Approved" ? "Reject" : "Approved" } : item))
                                );
                                setMenuFor(null);
                              }}
                              onDelete={() => {
                                setLeaves((list) => list.filter((item) => item.id !== r.id));
                                setMenuFor(null);
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SubView: OVERTIME ----------------- */}
      {subPage === "overtime" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCardSimple
              label="Overtime Employee"
              value={100}
              icon={Users}
              className="border-violet-200/70 bg-violet-50 dark:border-violet-500/20 dark:bg-violet-500/10"
              iconClass="text-violet-600 dark:text-violet-400"
            />
            <StatCardSimple
              label="Overtime Hours"
              value={15}
              icon={Timer}
              className="border-orange-200/70 bg-orange-50 dark:border-orange-500/20 dark:bg-orange-500/10"
              iconClass="text-orange-600 dark:text-orange-400"
            />
            <StatCardSimple
              label="Pending Request"
              value={65}
              icon={Hourglass}
              className="border-indigo-200/70 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/10"
              iconClass="text-indigo-600 dark:text-indigo-400"
            />
            <StatCardSimple
              label="Reject"
              value={20}
              icon={AlertCircle}
              className="border-emerald-200/70 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10"
              iconClass="text-emerald-600 dark:text-emerald-400"
            />
          </div>

          {renderFilterBar(
            <button
              onClick={() => setShowAddOvertime(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-4 w-4" />
              Add Over Time
            </button>
          )}

          <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[940px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                    {["Employee ID", "Employee", "Date", "Department", "Total Days", "Working Hours", "Types", "Status", "Action"].map((h) => (
                      <th key={h} className={cn("px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500", h === "Action" && "text-right")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {overtime
                    .filter((r) => !effectiveQuery || r.name.toLowerCase().includes(effectiveQuery) || r.id.toLowerCase().includes(effectiveQuery))
                    .map((r) => (
                      <tr key={r.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5 font-semibold text-slate-500 dark:text-slate-400">{r.id}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={r.name} />
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.date}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.department}</td>
                        <td className="px-5 py-3.5 text-slate-600 tabular-nums dark:text-slate-300">{r.totalDays}</td>
                        <td className="px-5 py-3.5 text-slate-600 tabular-nums dark:text-slate-300">{r.workingHours}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.type}</td>
                        <td className="px-5 py-3.5">
                          <span className={cn("font-bold", r.status === "Approved" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end">
                            <RowActionMenu
                              open={menuFor === r.id}
                              onToggle={() => setMenuFor(menuFor === r.id ? null : r.id)}
                              onAction={() => {
                                setOvertime((list) =>
                                  list.map((item) => (item.id === r.id ? { ...item, status: item.status === "Approved" ? "Reject" : "Approved" } : item))
                                );
                                setMenuFor(null);
                              }}
                              onDelete={() => {
                                setOvertime((list) => list.filter((item) => item.id !== r.id));
                                setMenuFor(null);
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SubView: SHIFT ----------------- */}
      {subPage === "shift" && (
        <>
          {renderFilterBar(
            <button
              onClick={() => setShowAddShift(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-4 w-4" />
              Add Shift
            </button>
          )}

          <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                    {["Employee ID", "Employee Name", "Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Weekly", "Action"].map((h) => (
                      <th key={h} className={cn("px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500", h === "Action" && "text-right")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shifts
                    .filter((r) => !effectiveQuery || r.name.toLowerCase().includes(effectiveQuery) || r.id.toLowerCase().includes(effectiveQuery))
                    .map((r) => (
                      <tr key={r.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5 font-semibold text-slate-500 dark:text-slate-400">{r.id}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={r.name} />
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{r.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.sun}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.mon}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.tue}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.wed}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.thur}</td>
                        <td className={cn("px-5 py-3.5 font-medium", r.fri === "Off" ? "text-slate-400" : "text-emerald-600")}>{r.fri}</td>
                        <td className="px-5 py-3.5 font-semibold text-slate-700 dark:text-slate-200">{r.weekly}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end">
                            <RowActionMenu
                              open={menuFor === r.id}
                              onToggle={() => setMenuFor(menuFor === r.id ? null : r.id)}
                              onAction={() => {
                                setShifts((list) =>
                                  list.map((item) => (item.id === r.id ? { ...item, fri: item.fri === "Off" ? "Day" : "Off", weekly: item.fri === "Off" ? "7 Day" : "6 Day" } : item))
                                );
                                setMenuFor(null);
                              }}
                              onDelete={() => {
                                setShifts((list) => list.filter((item) => item.id !== r.id));
                                setMenuFor(null);
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Modals */}
      {showAddLeave && <AddLeaveModal onClose={() => setShowAddLeave(false)} onAdd={(r) => setLeaves([r, ...leaves])} />}
      {showAddOvertime && <AddOvertimeModal onClose={() => setShowAddOvertime(false)} onAdd={(r) => setOvertime([r, ...overtime])} />}
      {showAddShift && <AddShiftModal onClose={() => setShowAddShift(false)} onAdd={(r) => setShifts([r, ...shifts])} />}
    </div>
  );
}
