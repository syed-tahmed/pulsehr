import { EMPLOYEES } from "./hrData";

export type TaskStatus = "todo" | "ongoing" | "complete";
export type TaskPriority = "High" | "Medium" | "Low";

export interface Task {
  id: string;
  name: string;
  description: string;
  created: string;
  deadline: string;
  teamLead: string;
  members: string[]; // employee names
  status: TaskStatus;
  progress: number; // 0-100
  priority: TaskPriority;
  notes: string[];
  feedback: string[];
  meeting: string;
  accent: string; // card accent color
}

export const ACCENTS = ["#10b981", "#0f172a", "#9f1239", "#0ea5e9", "#7c3aed", "#0d9488"];

const NAMES = EMPLOYEES.slice(0, 18).map((e) => e.name);

const TASK_NAMES = [
  "Design app UI",
  "Landing page revamp",
  "Onboarding flow",
  "Design system audit",
  "Mobile checkout",
  "Marketing website",
  "Dashboard analytics",
  "Careers page",
  "Email templates",
  "Brand refresh",
  "Customer portal",
  "Help center",
];

function pickMembers(seed: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < 4; i++) out.push(NAMES[(seed * 3 + i * 5) % NAMES.length]);
  return [...new Set(out)];
}

let counter = 0;
function make(status: TaskStatus): Task {
  counter++;
  const seed = counter;
  return {
    id: `TSK-${100 + counter}`,
    name: TASK_NAMES[(seed - 1) % TASK_NAMES.length],
    description:
      "Contrary to popular belief, Lorem Ipsum is not simply random text. It has roots in a piece of classical Latin literature from 45 BC.",
    created: "Jul 2, 2025",
    deadline: status === "complete" ? "Jul 28, 2025" : "2 Weeks Left, 7pm",
    teamLead: NAMES[seed % NAMES.length],
    members: pickMembers(seed),
    status,
    progress: status === "complete" ? 100 : status === "ongoing" ? 25 + ((seed * 13) % 55) : 0,
    priority: (["High", "Medium", "Low"] as const)[seed % 3],
    notes: [
      "Sync typography scale with the new design tokens before hand-off.",
      "Validate color contrast for all interactive states (WCAG AA).",
      "Collect component usage stats from the current library.",
      "Prepare a migration checklist for the engineering team.",
    ].slice(0, 2 + (seed % 3)),
    feedback: [
      "Stakeholders approved the general direction in the last review.",
      "Marketing requested an earlier preview of the hero section.",
      "QA flagged spacing inconsistencies on small screens.",
    ].slice(0, 1 + (seed % 3)),
    meeting: "12/09/2025, Monday, 09:00 PM",
    accent: ACCENTS[seed % ACCENTS.length],
  };
}

export const INITIAL_TASKS: Task[] = [
  ...Array.from({ length: 8 }, () => make("todo")),
  ...Array.from({ length: 8 }, () => make("ongoing")),
  ...Array.from({ length: 8 }, () => make("complete")),
];

export const MEMBER_POOL = NAMES;
