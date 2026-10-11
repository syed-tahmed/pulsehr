import { useState, type ReactNode } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import type { DeptSlice, TrendPoint } from "../data/hrData";
import { fmtNum } from "../data/hrData";

/* ---------------- Shared ---------------- */

export function ChartCard({
  title,
  subtitle,
  children,
  right,
  className,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        "animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900 " +
        (className ?? "")
      }
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{subtitle}</p>
          )}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

interface TooltipRow {
  name: string;
  value: number | string;
  color?: string;
}

function CustomTooltip({
  active,
  label,
  payload,
  suffix,
}: {
  active?: boolean;
  label?: string;
  payload?: any[];
  suffix?: Record<string, string>;
}) {
  if (!active || !payload?.length) return null;
  const rows: TooltipRow[] = payload.map((p) => ({
    name: p.name,
    value:
      typeof p.value === "number"
        ? fmtNum(Math.round(p.value * 10) / 10) + (suffix?.[p.name] ?? "")
        : p.value,
    color: p.color || p.fill,
  }));
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur dark:border-slate-700 dark:bg-slate-800/95">
      {label && (
        <p className="mb-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">{label}</p>
      )}
      {rows.map((r) => (
        <div key={r.name} className="flex items-center gap-2 py-0.5 text-xs">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: r.color ?? "#94a3b8" }}
          />
          <span className="text-slate-500 dark:text-slate-400">{r.name}</span>
          <span className="ml-auto pl-4 font-semibold text-slate-800 tabular-nums dark:text-slate-100">
            {r.value}
          </span>
        </div>
      ))}
    </div>
  );
}

const gridProps = {
  strokeDasharray: "3 6",
  stroke: "currentColor",
  className: "text-slate-200 dark:text-slate-700/60",
  vertical: false,
};

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fontSize: 11, fill: "#94a3b8" },
};

/* ---------------- Line / Area chart: workforce trend ---------------- */

export function WorkforceTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 4, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="gradHead" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" {...axisProps} minTickGap={24} />
          <YAxis yAxisId="left" {...axisProps} width={54} />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[80, 100]}
            {...axisProps}
            width={40}
            tickFormatter={(v: number) => v + "%"}
          />
          <Tooltip
            content={<CustomTooltip suffix={{ "Attendance rate": "%" }} />}
            cursor={{ stroke: "#94a3b8", strokeDasharray: "4 4" }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="headcount"
            name="Headcount"
            stroke="#6366f1"
            strokeWidth={2.5}
            fill="url(#gradHead)"
            animationDuration={700}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="attendance"
            name="Attendance rate"
            stroke="#10b981"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={false}
            animationDuration={700}
            activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ---------------- Bar chart: hires vs exits ---------------- */

export function HiresExitsChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 4, left: -22, bottom: 0 }} barGap={3}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" {...axisProps} minTickGap={24} />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(148,163,184,0.12)" }}
          />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar
            dataKey="hires"
            name="Hires"
            fill="#10b981"
            radius={[5, 5, 0, 0]}
            animationDuration={700}
            maxBarSize={26}
          />
          <Bar
            dataKey="exits"
            name="Exits"
            fill="#f43f5e"
            radius={[5, 5, 0, 0]}
            animationDuration={700}
            maxBarSize={26}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ---------------- Donut chart: dept breakdown ---------------- */

export function DeptDonutChart({ data, dimOthers }: { data: DeptSlice[]; dimOthers?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const shown = active !== null ? data[active] : null;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomTooltip />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="dept"
              innerRadius="68%"
              outerRadius="96%"
              paddingAngle={3}
              cornerRadius={6}
              animationDuration={700}
              onMouseEnter={(_, i) => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              {data.map((d, i) => (
                <Cell
                  key={d.dept}
                  fill={d.color}
                  opacity={
                    (dimOthers && dimOthers !== "All" && d.dept !== dimOthers) ||
                    (active !== null && active !== i)
                      ? 0.35
                      : 1
                  }
                  stroke="none"
                  style={{ transition: "opacity 0.25s ease", outline: "none", cursor: "pointer" }}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {fmtNum(shown ? shown.value : total)}
          </p>
          <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
            {shown ? shown.dept : "Total staff"}
          </p>
        </div>
      </div>
      <div className="grid w-full grid-cols-2 gap-x-4 gap-y-2">
        {data.map((d, i) => (
          <button
            key={d.dept}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            className="flex items-center gap-2 rounded-lg px-2 py-1 text-left text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color }} />
            <span className="truncate text-slate-500 dark:text-slate-400">{d.dept}</span>
            <span className="ml-auto font-semibold text-slate-800 tabular-nums dark:text-slate-200">
              {total ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
