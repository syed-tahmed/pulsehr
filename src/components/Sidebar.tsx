import { useState } from "react";
import {
  LayoutGrid,
  Users,
  ClipboardList,
  CalendarCheck,
  BarChart3,
  Wallet,
  Briefcase,
  Bell,
  Settings,
  LogOut,
  X,
  Activity,
  ChevronDown,
  Video,
  MessageSquare,
  Ticket,
  Mail,
} from "lucide-react";
import { cn } from "../utils/cn";

export type Page =
  | "overview"
  | "projects"
  | "employees"
  | "salary"
  | "profile"
  | "attendance-daily"
  | "attendance-monthly"
  | "attendance-leave"
  | "attendance-overtime"
  | "attendance-shift"
  | "notice"
  | "hr-job"
  | "hr-application"
  | "hr-recruitment"
  | "meeting"
  | "messages"
  | "email"
  | "ticket"
  | "reports";

const NAV: {
  label: string;
  icon: typeof LayoutGrid;
  page?: Page;
  children?: { label: string; page: Page }[];
}[] = [
  { label: "Overview", icon: LayoutGrid, page: "overview" },
  { label: "Meeting", icon: Video, page: "meeting" },
  { label: "Message", icon: MessageSquare, page: "messages" },
  { label: "Email", icon: Mail, page: "email" },
  { label: "Project", icon: ClipboardList, page: "projects" },
  { label: "Ticket", icon: Ticket, page: "ticket" },
  {
    label: "Employee",
    icon: Users,
    children: [
      { label: "All Employees", page: "employees" },
      { label: "Employee Salary", page: "salary" },
      { label: "Profile", page: "profile" },
    ],
  },
  {
    label: "Attendance",
    icon: CalendarCheck,
    children: [
      { label: "Daily Attendance", page: "attendance-daily" },
      { label: "Monthly Attendance", page: "attendance-monthly" },
      { label: "Leave", page: "attendance-leave" },
      { label: "Over-Time", page: "attendance-overtime" },
      { label: "Shift", page: "attendance-shift" },
    ],
  },
  { label: "Notice", icon: Bell, page: "notice" },
  {
    label: "HR Tab",
    icon: Briefcase,
    children: [
      { label: "Job", page: "hr-job" },
      { label: "Job Application", page: "hr-application" },
      { label: "Job Recruitment", page: "hr-recruitment" },
    ],
  },
  { label: "Reports", icon: BarChart3, page: "reports" },
  { label: "Payroll", icon: Wallet },
  { label: "Settings", icon: Settings },
];

interface Props {
  open: boolean;
  onClose: () => void;
  page: Page;
  onNavigate: (p: Page) => void;
}

export default function Sidebar({ open, onClose, page, onNavigate }: Props) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  return (
    <>
      {/* mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white px-4 py-6 transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900",
          "lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/25">
              <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Pulse<span className="text-emerald-500">HR</span>
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-8 flex-1 space-y-1 overflow-y-auto">
          {NAV.map(({ label, icon: Icon, page: target, children }) => {
            if (children) {
              const childActive = children.some((c) => c.page === page);
              const expanded = openGroup === label || childActive;
              return (
                <div key={label}>
                  <button
                    onClick={() => setOpenGroup(expanded && !childActive ? null : label)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                      childActive
                        ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    {label}
                    <ChevronDown
                      className={cn(
                        "ml-auto h-4 w-4 transition-transform duration-200",
                        expanded && "rotate-180"
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-300",
                      expanded ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
                    )}
                  >
                    <div className="ml-5 mt-1 space-y-0.5 border-l border-slate-200 pl-3 dark:border-slate-700">
                      {children.map((c) => {
                        const active = c.page === page;
                        return (
                          <button
                            key={c.page}
                            onClick={() => {
                              onNavigate(c.page);
                              onClose();
                            }}
                            className={cn(
                              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                              active
                                ? "text-slate-900 dark:text-emerald-400"
                                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full transition-colors",
                                active
                                  ? "bg-emerald-500"
                                  : "bg-slate-300 dark:bg-slate-600"
                              )}
                            />
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }
            const active = target !== undefined && target === page;
            return (
              <button
                key={label}
                onClick={() => {
                  if (target) {
                    onNavigate(target);
                    onClose();
                  }
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 dark:bg-emerald-500/15 dark:text-emerald-400"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="mt-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white">
          <p className="text-sm font-semibold">Quarterly Review</p>
          <p className="mt-1 text-xs text-emerald-50/90">
            Performance cycle closes in 12 days.
          </p>
          <button className="mt-3 w-full rounded-lg bg-white/20 py-1.5 text-xs font-semibold backdrop-blur transition hover:bg-white/30">
            Start Reviews
          </button>
        </div>

        <button className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white">
          <LogOut className="h-[18px] w-[18px]" />
          Logout
        </button>
      </aside>
    </>
  );
}
