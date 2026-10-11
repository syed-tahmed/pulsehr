// ---------- Types ----------
export type Department =
  | "Engineering"
  | "Design"
  | "Marketing"
  | "Sales"
  | "Finance"
  | "HR";

export const DEPARTMENTS: Department[] = [
  "Engineering",
  "Design",
  "Marketing",
  "Sales",
  "Finance",
  "HR",
];

export const DEPT_COLORS: Record<Department, string> = {
  Engineering: "#6366f1",
  Design: "#ec4899",
  Marketing: "#f59e0b",
  Sales: "#10b981",
  Finance: "#0ea5e9",
  HR: "#8b5cf6",
};

export interface DayMetric {
  date: Date;
  dept: Department;
  headcount: number;
  present: number; // employees present that day
  hires: number;
  exits: number;
  overtimeHours: number;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  dept: Department;
  status: "Active" | "On Leave" | "Remote";
  gender: "Male" | "Female";
  email: string;
  phone: string;
  attendance: number; // %
  performance: number; // 1-5
  salary: number;
  joined: Date;
}

// ---------- Seeded PRNG (deterministic, feels alive but stable) ----------
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20240517);

// ---------- Daily metrics for the last 365 days ----------
const BASE_HEADCOUNT: Record<Department, number> = {
  Engineering: 118,
  Design: 34,
  Marketing: 41,
  Sales: 63,
  Finance: 22,
  HR: 14,
};

const GROWTH: Record<Department, number> = {
  Engineering: 0.09,
  Design: 0.05,
  Marketing: 0.03,
  Sales: 0.07,
  Finance: 0.015,
  HR: 0.01,
};

export const TODAY = (() => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
})();

function daysAgo(n: number): Date {
  const d = new Date(TODAY);
  d.setDate(d.getDate() - n);
  return d;
}

export const DAILY_METRICS: DayMetric[] = (() => {
  const rows: DayMetric[] = [];
  const running: Record<Department, number> = { ...BASE_HEADCOUNT };

  for (let i = 364; i >= 0; i--) {
    const date = daysAgo(i);
    const dow = date.getDay();
    const isWeekend = dow === 0 || dow === 6;
    const progress = (364 - i) / 364;
    // gentle seasonal wave for attendance
    const season = Math.sin((progress * Math.PI * 2 * 365) / 90) * 0.02;

    for (const dept of DEPARTMENTS) {
      // hires / exits — probabilistic, more hires than exits to grow
      const target =
        BASE_HEADCOUNT[dept] * (1 + GROWTH[dept] * progress * 3.2);
      const pressure = (target - running[dept]) / target;
      let hires = 0;
      let exits = 0;
      if (!isWeekend) {
        if (rand() < 0.09 + Math.max(0, pressure) * 0.8) hires = 1 + (rand() < 0.18 ? 1 : 0);
        if (rand() < 0.055 + Math.max(0, -pressure) * 0.4) exits = 1;
      }
      running[dept] += hires - exits;

      const baseRate = 0.965 - (isWeekend ? 0.93 : 0);
      const noise = (rand() - 0.5) * 0.05;
      const rate = Math.min(1, Math.max(0, baseRate + season + noise));
      const present = Math.round(running[dept] * rate);

      rows.push({
        date,
        dept,
        headcount: running[dept],
        present,
        hires,
        exits,
        overtimeHours: isWeekend
          ? Math.round(rand() * 6)
          : Math.round(8 + rand() * 30 * (dept === "Engineering" ? 1.6 : 1)),
      });
    }
  }
  return rows;
})();

// ---------- Employees ----------
const FIRST = [
  "Ava", "Liam", "Sofia", "Noah", "Maya", "Ethan", "Zara", "Lucas", "Ivy",
  "Omar", "Nina", "Kai", "Lena", "Ravi", "Elsa", "Marco", "Aisha", "Felix",
  "Dana", "Hugo", "Priya", "Jonas", "Mila", "Andre", "Sara", "Tariq", "Emma",
  "Diego", "Yuki", "Owen", "Leila", "Victor", "Chloe", "Ibrahim", "Anya",
  "Mateo", "Freya", "Daniel", "Rosa", "Adam", "Naomi", "Oscar", "Iris",
  "Samuel", "Aline", "Peter", "Jade", "Karim", "Elena", "Tom",
];
const LAST = [
  "Khan", "Meyer", "Silva", "Chen", "Okafor", "Novak", "Haddad", "Berg",
  "Rossi", "Tanaka", "Weber", "Costa", "Ali", "Dubois", "Nguyen", "Kovacs",
  "Moreau", "Schmidt", "Iversen", "Patel", "Garcia", "Lindqvist", "Osei",
  "Fischer", "Ramos", "Kaur", "Janssen", "Petrov", "Diallo", "Vega",
];

const ROLES: Record<Department, string[]> = {
  Engineering: ["Frontend Engineer", "Backend Engineer", "DevOps Engineer", "QA Engineer", "Engineering Manager", "Data Engineer"],
  Design: ["Product Designer", "UI Designer", "UX Researcher", "Design Lead"],
  Marketing: ["Content Strategist", "SEO Specialist", "Brand Manager", "Growth Marketer"],
  Sales: ["Account Executive", "Sales Development Rep", "Sales Manager", "Solutions Consultant"],
  Finance: ["Financial Analyst", "Accountant", "Controller", "Payroll Specialist"],
  HR: ["HR Generalist", "Recruiter", "People Ops Manager", "L&D Specialist"],
};

const SALARY_BAND: Record<Department, [number, number]> = {
  Engineering: [78, 165],
  Design: [64, 120],
  Marketing: [52, 105],
  Sales: [48, 130],
  Finance: [60, 125],
  HR: [50, 98],
};

const eRand = mulberry32(987123);

const FEMALE_FIRST = new Set([
  "Ava", "Sofia", "Maya", "Zara", "Ivy", "Nina", "Lena", "Elsa", "Aisha",
  "Dana", "Priya", "Mila", "Sara", "Emma", "Yuki", "Leila", "Chloe", "Anya",
  "Freya", "Rosa", "Naomi", "Iris", "Aline", "Jade", "Elena",
]);

export const EMPLOYEES: Employee[] = (() => {
  const list: Employee[] = [];
  const used = new Set<string>();
  const weights: [Department, number][] = [
    ["Engineering", 0.34],
    ["Sales", 0.19],
    ["Marketing", 0.14],
    ["Design", 0.12],
    ["Finance", 0.11],
    ["HR", 0.1],
  ];

  for (let i = 0; i < 64; i++) {
    let name = "";
    do {
      name = `${FIRST[Math.floor(eRand() * FIRST.length)]} ${LAST[Math.floor(eRand() * LAST.length)]}`;
    } while (used.has(name));
    used.add(name);

    let r = eRand();
    let dept: Department = "Engineering";
    for (const [d, w] of weights) {
      if (r < w) { dept = d; break; }
      r -= w;
    }

    const roles = ROLES[dept];
    const [lo, hi] = SALARY_BAND[dept];
    const statusR = eRand();
    const joined = daysAgo(Math.floor(eRand() * 1800) + 20);

    const [firstName, lastName] = name.split(" ");
    const phone = `(${Math.floor(200 + eRand() * 780)}) 555-0${String(Math.floor(eRand() * 200)).padStart(3, "0")}`;

    list.push({
      id: `EMP-${String(1001 + i)}`,
      name,
      role: roles[Math.floor(eRand() * roles.length)],
      dept,
      status: statusR < 0.72 ? "Active" : statusR < 0.86 ? "Remote" : "On Leave",
      gender: FEMALE_FIRST.has(firstName) ? "Female" : "Male",
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@pulsehr.io`,
      phone,
      attendance: Math.round((88 + eRand() * 11.6) * 10) / 10,
      performance: Math.round((3 + eRand() * 2) * 10) / 10,
      salary: Math.round((lo + eRand() * (hi - lo)) * 1000),
      joined,
    });
  }
  return list.sort((a, b) => a.id.localeCompare(b.id));
})();

// ---------- Aggregation helpers ----------
export interface RangeOption {
  label: string;
  days: number;
}

export const RANGE_OPTIONS: RangeOption[] = [
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "6M", days: 182 },
  { label: "1Y", days: 365 },
];

export type Segment = "All" | Department;

export function filterMetrics(days: number, segment: Segment, offset = 0): DayMetric[] {
  const start = daysAgo(days + offset - 1);
  const end = daysAgo(offset);
  return DAILY_METRICS.filter(
    (m) =>
      m.date >= start &&
      m.date <= end &&
      (segment === "All" || m.dept === segment)
  );
}

export interface KpiSet {
  headcount: number;
  attendanceRate: number; // %
  hires: number;
  attritionRate: number; // %
  overtime: number;
}

export function computeKpis(metrics: DayMetric[]): KpiSet {
  if (metrics.length === 0)
    return { headcount: 0, attendanceRate: 0, hires: 0, attritionRate: 0, overtime: 0 };

  const lastDate = metrics[metrics.length - 1].date.getTime();
  const lastDay = metrics.filter((m) => m.date.getTime() === lastDate);
  const headcount = lastDay.reduce((s, m) => s + m.headcount, 0);

  // attendance on weekdays only
  const weekdays = metrics.filter((m) => {
    const d = m.date.getDay();
    return d !== 0 && d !== 6;
  });
  const present = weekdays.reduce((s, m) => s + m.present, 0);
  const possible = weekdays.reduce((s, m) => s + m.headcount, 0);

  const hires = metrics.reduce((s, m) => s + m.hires, 0);
  const exits = metrics.reduce((s, m) => s + m.exits, 0);
  const avgHeadcount =
    metrics.reduce((s, m) => s + m.headcount, 0) / Math.max(1, metrics.length);

  return {
    headcount,
    attendanceRate: possible ? (present / possible) * 100 : 0,
    hires,
    attritionRate: avgHeadcount ? (exits / avgHeadcount) * 100 : 0,
    overtime: metrics.reduce((s, m) => s + m.overtimeHours, 0),
  };
}

export interface TrendPoint {
  label: string;
  headcount: number;
  attendance: number; // %
  hires: number;
  exits: number;
}

/** Bucket daily metrics into a manageable number of chart points. */
export function bucketMetrics(metrics: DayMetric[], days: number): TrendPoint[] {
  if (metrics.length === 0) return [];
  // group rows by date
  const byDate = new Map<number, DayMetric[]>();
  for (const m of metrics) {
    const k = m.date.getTime();
    const arr = byDate.get(k);
    if (arr) arr.push(m);
    else byDate.set(k, [m]);
  }
  const dates = [...byDate.keys()].sort((a, b) => a - b);

  const bucketSize = days <= 14 ? 1 : days <= 45 ? 3 : days <= 100 ? 7 : days <= 200 ? 14 : 30;

  const points: TrendPoint[] = [];
  for (let i = 0; i < dates.length; i += bucketSize) {
    const slice = dates.slice(i, i + bucketSize);
    const rows = slice.flatMap((d) => byDate.get(d)!);
    const lastRows = byDate.get(slice[slice.length - 1])!;
    const weekdayRows = rows.filter((m) => {
      const d = m.date.getDay();
      return d !== 0 && d !== 6;
    });
    const present = weekdayRows.reduce((s, m) => s + m.present, 0);
    const possible = weekdayRows.reduce((s, m) => s + m.headcount, 0);
    const first = new Date(slice[0]);

    points.push({
      label:
        bucketSize === 1
          ? first.toLocaleDateString("en-US", { month: "short", day: "numeric" })
          : bucketSize >= 30
            ? first.toLocaleDateString("en-US", { month: "short" })
            : first.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      headcount: lastRows.reduce((s, m) => s + m.headcount, 0),
      attendance: possible ? Math.round((present / possible) * 1000) / 10 : 0,
      hires: rows.reduce((s, m) => s + m.hires, 0),
      exits: rows.reduce((s, m) => s + m.exits, 0),
    });
  }
  return points;
}

export interface DeptSlice {
  dept: Department;
  value: number;
  color: string;
}

export function deptBreakdown(days: number): DeptSlice[] {
  const metrics = filterMetrics(days, "All");
  if (metrics.length === 0) return [];
  const lastDate = metrics[metrics.length - 1].date.getTime();
  return DEPARTMENTS.map((dept) => {
    const row = metrics.find(
      (m) => m.date.getTime() === lastDate && m.dept === dept
    );
    return { dept, value: row?.headcount ?? 0, color: DEPT_COLORS[dept] };
  });
}

export function fmtNum(n: number): string {
  return n.toLocaleString("en-US");
}

export function fmtMoney(n: number): string {
  return "$" + n.toLocaleString("en-US");
}
