import { EMPLOYEES } from "./hrData";

export type MeetingColorKey = "violet" | "emerald" | "rose" | "sky" | "cyan";

export interface MeetingItem {
  id: string;
  title: string;
  time: string; // "10:00 - 12:00"
  description: string;
  participants: string[];
  extraCount: number;
  group: "14 July" | "Today" | "Tomorrow";
  color: MeetingColorKey;
  room?: string;
}

const names = EMPLOYEES.slice(0, 12).map((e) => e.name);

function team(seed: number): string[] {
  return [0, 1, 2].map((i) => names[(seed + i * 2) % names.length]);
}

export const INITIAL_MEETINGS: MeetingItem[] = [
  {
    id: "mt-1",
    title: "UI/UX Design Team Meeting",
    time: "10:00 - 12:00",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(0),
    extraCount: 5,
    group: "14 July",
    color: "violet",
    room: "Design Studio A",
  },
  {
    id: "mt-2",
    title: "Engineering Standup",
    time: "09:15 - 09:45",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(3),
    extraCount: 5,
    group: "14 July",
    color: "emerald",
    room: "Pod B",
  },
  {
    id: "mt-3",
    title: "Q3 Hiring Sync",
    time: "13:30 - 14:30",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(5),
    extraCount: 5,
    group: "14 July",
    color: "rose",
    room: "HR Room 2",
  },
  {
    id: "mt-4",
    title: "Product Roadmap Review",
    time: "11:00 - 12:00",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(7),
    extraCount: 5,
    group: "Today",
    color: "emerald",
    room: "Board Room",
  },
  {
    id: "mt-5",
    title: "Design System Workshop",
    time: "10:00 - 12:00",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(1),
    extraCount: 5,
    group: "Today",
    color: "sky",
    room: "Design Studio A",
  },
  {
    id: "mt-6",
    title: "Backend Architecture Call",
    time: "15:00 - 16:00",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(4),
    extraCount: 5,
    group: "Today",
    color: "violet",
    room: "Pod B",
  },
  {
    id: "mt-7",
    title: "Marketing Sprint Planning",
    time: "10:00 - 11:00",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(6),
    extraCount: 5,
    group: "Tomorrow",
    color: "sky",
    room: "Marketing Pod",
  },
  {
    id: "mt-8",
    title: "Customer Success Retrospective",
    time: "14:00 - 15:00",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(8),
    extraCount: 5,
    group: "Tomorrow",
    color: "rose",
    room: "Sales Room 1",
  },
  {
    id: "mt-9",
    title: "UI/UX Design Team Meeting",
    time: "10:00 - 12:00",
    description:
      "Dorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et velit interdum, ac aliquet odio mattis.",
    participants: team(2),
    extraCount: 5,
    group: "Tomorrow",
    color: "cyan",
    room: "Design Studio A",
  },
];

export const ROOM_OPTIONS = [
  "Design Studio A",
  "Pod B",
  "HR Room 2",
  "Board Room",
  "Marketing Pod",
  "Sales Room 1",
  "Virtual / Zoom",
];
