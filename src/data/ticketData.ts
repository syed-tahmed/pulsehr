import { EMPLOYEES } from "./hrData";

export type TicketPriority = "High" | "Medium" | "Low";
export type TicketStatus = "New" | "Open" | "Pending" | "Resolved";

export interface TicketMessage {
  id: string;
  author: string;
  time: string;
  text: string;
  mine?: boolean;
}

export interface Ticket {
  id: string; // e.g. 145634
  subject: string;
  assignStaff: string;
  client: string;
  createDate: string; // 7/2/2020
  lastReply: string; // 15/2/2020
  priority: TicketPriority;
  status: TicketStatus;
  description: string;
  cc?: string;
  thread: TicketMessage[];
}

const staff = EMPLOYEES.slice(0, 10).map((e) => e.name);

const SUBJECTS: { subject: string; client: string; desc: string; replies: string[] }[] = [
  {
    subject: "Laptop Problem",
    client: "IT Support",
    desc: "Employee laptop won't boot past the BIOS screen. Black screen with blinking cursor after the vendor logo. Tried external monitor — same result.",
    replies: [
      "I've already tried a hard reset + removing the battery for 5 minutes. Same behavior.",
      "Confirmed hardware fault on the display ribbon. Replacement unit shipped — tracking #LS8417.",
    ],
  },
  {
    subject: "VPN access issue",
    client: "Nadia Rahman",
    desc: "Can't connect to the corporate VPN since this morning. Error code 720. Remote work blocked until resolved.",
    replies: ["Restarted the VPN service credentials on my side, still the same error."],
  },
  {
    subject: "Salary slip correction",
    client: "Payroll Desk",
    desc: "July salary slip shows the old rent allowance. Grade was upgraded in June and should reflect G-8 rates.",
    replies: ["HR confirmed grade update effective 1 July — correction will post in the supplementary slip."],
  },
  {
    subject: "New monitor request",
    client: "Office Ops",
    desc: "Requesting a 27\" monitor for the second workstation. Current setup shares one screen between two analysts.",
    replies: [],
  },
  {
    subject: "Account locked",
    client: "Identity Mgmt",
    desc: "HR portal account locked after password attempts. Unlock email never arrives.",
    replies: ["Unlock link resent to your work mail — also check the spam folder, our mail gateway re-routed mail yesterday."],
  },
  {
    subject: "Badge renewal",
    client: "Front Desk",
    desc: "Access badge expires next week and badge office is closed on Fridays. Need renewal photos approved first.",
    replies: [],
  },
  {
    subject: "Email not syncing",
    client: "IT Support",
    desc: "Outlook mobile stopped syncing 2 days ago. Works fine on desktop. Already removed and re-added the account.",
    replies: ["Outlook mobile support policy blocked old app versions — update the app to 4.36 or newer."],
  },
  {
    subject: "Software license renewal",
    client: "Procurement",
    desc: "Design suite team license expires EOM. 14 seats need renewal, budget code attached.",
    replies: ["Quote received from vendor, waiting on finance approval."],
  },
  {
    subject: "Seat reassignment",
    client: "Facilities",
    desc: "Requesting move from floor 2 (noisy area near conference hall) to the quieter zone near design team.",
    replies: [],
  },
  {
    subject: "Wifi connectivity issue",
    client: "Network Ops",
    desc: "Meeting room Atlas drops wifi every 10–15 minutes. Affects client demos frequently.",
    replies: ["Access point in Atlas restarted. Watching error logs — firmware update pending."],
  },
  {
    subject: "Printer jam on floor 2",
    client: "Office Ops",
    desc: "The shared printer jams on duplex prints. Paper path sensor suspected.",
    replies: [],
  },
  {
    subject: "Figma access request",
    client: "Design Ops",
    desc: "New joiner needs editor access to the shared Figma workspace + design system library.",
    replies: ["Invite sent — accept the link and you'll inherit the viewer permissions first; editor after team lead approval."],
  },
];

const PRIORITIES: TicketPriority[] = ["High", "Medium", "High", "Low"];
const STATUSES: TicketStatus[] = ["New", "New", "Open", "Pending", "New", "Open", "Resolved"];

export const INITIAL_TICKETS: Ticket[] = SUBJECTS.map((s, i) => {
  const assigned = staff[(i * 2) % staff.length];
  const status = STATUSES[i % STATUSES.length];
  const thread: TicketMessage[] = [
    {
      id: `t-${i}-0`,
      author: s.client,
      time: "9:41 AM",
      text: s.desc,
    },
    ...s.replies.map((r, j) => ({
      id: `t-${i}-${j + 1}`,
      author: j % 2 === 0 ? s.client : assigned,
      time: `${10 + j}:0${j + 2} AM`,
      text: r,
      mine: j % 2 === 1,
    })),
  ];

  return {
    id: String(145600 + i * 34),
    subject: s.subject,
    assignStaff: assigned,
    client: s.client,
    createDate: `${(i % 9) + 1}/2/2025`,
    lastReply: `${15 + (i % 6)}/2/2025`,
    priority: PRIORITIES[i % PRIORITIES.length],
    status,
    description: s.desc,
    cc: i % 4 === 0 ? staff[(i + 3) % staff.length] : undefined,
    thread,
  };
});
