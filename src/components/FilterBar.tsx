import { CalendarRange, Building2 } from "lucide-react";
import { cn } from "../utils/cn";
import { DEPARTMENTS, RANGE_OPTIONS, type Segment } from "../data/hrData";

interface Props {
  rangeDays: number;
  onRange: (days: number) => void;
  segment: Segment;
  onSegment: (s: Segment) => void;
}

export default function FilterBar({ rangeDays, onRange, segment, onSegment }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <span className="hidden items-center gap-1.5 pl-2.5 text-xs font-medium text-slate-400 sm:flex dark:text-slate-500">
          <CalendarRange className="h-3.5 w-3.5" />
          Range
        </span>
        {RANGE_OPTIONS.map((o) => (
          <button
            key={o.days}
            onClick={() => onRange(o.days)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200",
              rangeDays === o.days
                ? "bg-slate-900 text-white shadow dark:bg-emerald-500 dark:text-slate-950"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1 pl-2.5 pr-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Building2 className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
        <select
          value={segment}
          onChange={(e) => onSegment(e.target.value as Segment)}
          className="cursor-pointer rounded-lg bg-transparent py-1.5 pr-1 text-xs font-semibold text-slate-700 outline-none dark:text-slate-200 [&>option]:dark:bg-slate-900"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
