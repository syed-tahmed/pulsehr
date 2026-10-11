import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../utils/cn";

interface Props {
  title: string;
  value: string;
  icon: LucideIcon;
  iconClass: string;
  delta: number; // % change vs previous period
  invert?: boolean; // when a decrease is good (e.g. attrition)
  sub: string;
  spark?: number[];
}

export default function KpiCard({ title, value, icon: Icon, iconClass, delta, invert, sub, spark }: Props) {
  const positive = invert ? delta <= 0 : delta >= 0;
  const max = spark && spark.length ? Math.max(...spark) : 1;
  const min = spark && spark.length ? Math.min(...spark) : 0;

  return (
    <div className="group animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/30">
      <div className="flex items-start justify-between">
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", iconClass)}>
          <Icon className="h-5 w-5" strokeWidth={2.2} />
        </div>
        <span
          className={cn(
            "flex items-center gap-0.5 rounded-full px-2 py-1 text-xs font-semibold",
            positive
              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
          )}
        >
          {delta >= 0 ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          {Math.abs(delta).toFixed(1)}%
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {value}
          </p>
        </div>
        {spark && spark.length > 1 && (
          <svg viewBox="0 0 100 36" className="h-9 w-24 overflow-visible" preserveAspectRatio="none">
            <polyline
              fill="none"
              stroke={positive ? "#10b981" : "#f43f5e"}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="transition-all duration-500"
              points={spark
                .map((v, i) => {
                  const x = (i / (spark.length - 1)) * 100;
                  const y = 32 - ((v - min) / Math.max(0.001, max - min)) * 28;
                  return `${x},${y}`;
                })
                .join(" ")}
            />
          </svg>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">{sub}</p>
    </div>
  );
}
