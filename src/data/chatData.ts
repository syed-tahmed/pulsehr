import { EMPLOYEES } from "./hrData";

export type ConversationType = "channel" | "dm";

export interface ChatMessage {
  id: string;
  author: string;
  time: string;
  text: string;
  mine?: boolean;
  reactions?: { icon: "thumbs" | "heart" | "check"; count: number }[];
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name: string;
  topic: string;
  online?: boolean;
  away?: boolean;
  unread: number;
  day: string;
  messages: ChatMessage[];
  replies: { author: string; texts: string[] }[];
}

const ME = "Masum Khan";

function names(from: number, to: number) {
  return EMPLOYEES.slice(from, to).map((e) => e.name);
}

function msg(
  id: string,
  author: string,
  time: string,
  text: string,
  reactions?: ChatMessage["reactions"],
  mine?: boolean
): ChatMessage {
  return { id, author: mine ? ME : author, time, text, reactions, mine };
}

const teamNames = names(0, 8);

export const CONVERSATIONS: Conversation[] = [
  {
    id: "c-general",
    type: "channel",
    name: "general",
    topic: "Company-wide announcements and updates",
    unread: 3,
    day: "Today",
    messages: [
      msg("m1", teamNames[1], "9:02 AM", "Morning everyone! Reminder that the Q3 kickoff is at 10 AM in the main hall. Town hall will be streamed for remote folks.", [
        { icon: "thumbs", count: 8 },
        { icon: "check", count: 3 },
      ]),
      msg("m2", teamNames[2], "9:15 AM", "Thanks for the heads up. Will the recording be shared afterwards for the Asia team?"),
      msg("m3", teamNames[1], "9:17 AM", "Yes! Recording + slides will be posted in #general after the session."),
      msg("m4", teamNames[3], "9:40 AM", "Also — new espresso machine installed on floor 3. Please use responsibly.", [
        { icon: "heart", count: 12 },
      ]),
      msg("m5", "", "9:58 AM", "Can we get the slides a bit earlier? I'd like to skim before the session.", undefined, true),
      msg("m6", teamNames[1], "10:05 AM", "Sure, attaching them right after town hall. They're still in review."),
    ],
    replies: [
      {
        author: teamNames[1],
        texts: [
          "Posting the recording in about 20 minutes.",
          "Good point — I'll pin it here as well.",
        ],
      },
      {
        author: teamNames[3],
        texts: [
          "Great idea, let's sync after the town hall.",
          "Announcement for that is drafted already, will publish tomorrow.",
        ],
      },
    ],
  },
  {
    id: "c-design",
    type: "channel",
    name: "design-team",
    topic: "Design system, reviews & critique",
    unread: 0,
    day: "Today",
    messages: [
      msg("m1", teamNames[4], "8:30 AM", "Shared the updated design tokens in Figma — colors, spacing, and the new elevation levels. Please review before Friday."),
      msg("m2", teamNames[5], "8:47 AM", "Looks great! Two notes: the hover state tokens for secondary buttons feel too subtle, and dark-mode toast colors need work."),
      msg("m3", teamNames[4], "8:52 AM", "Good catches — bumping hover contrast to 4.5:1 and will re-tune the toast palette today."),
      msg("m4", teamNames[6], "9:12 AM", "Can we also lock the icon stroke widths at 1.75? Devs are seeing 1.5 and 2 mixed in production.", [
        { icon: "thumbs", count: 5 },
      ]),
      msg("m5", "", "9:20 AM", "Agreed with 1.75. I'll document it in the design system README.", undefined, true),
      msg("m6", teamNames[4], "9:26 AM", "Done — tokens v2.4 is published. Check the what's new page."),
    ],
    replies: [
      {
        author: teamNames[4],
        texts: [
          "Padding values updated as well, have a look at frame 42.",
          "I'll move that to the design review agenda.",
        ],
      },
      {
        author: teamNames[5],
        texts: [
          "Nice! The contrast looks perfect now.",
        ],
      },
    ],
  },
  {
    id: "c-engineering",
    type: "channel",
    name: "engineering",
    topic: "Code reviews, deploys & tech talk",
    unread: 7,
    day: "Today",
    messages: [
      msg("m1", teamNames[6], "9:10 AM", "Deploy window moved to 4 PM today — the migration script needs one more validation pass. PR #1284 is up for final look."),
      msg("m2", teamNames[7], "9:14 AM", "Reviewing now. The index on employees.dept_id looks off — it should be composite with joined_sk."),
      msg("m3", teamNames[6], "9:19 AM", "Good eye. Fixed and pushed. Can you re-approve?"),
      msg("m4", teamNames[7], "9:26 AM", "Approved. Also let's schedule the post-deploy smoke checklist in #standup.", [
        { icon: "check", count: 6 },
      ]),
      msg("m5", "", "9:31 AM", "I'll own the smoke checklist tonight. Adding monitoring dashboards as well.", undefined, true),
      msg("m6", teamNames[6], "9:35 AM", "Perfect — tag me when dashboards are linked."),
    ],
    replies: [
      {
        author: teamNames[6],
        texts: [
          "Deploy is green. Migration took 38 seconds, zero locks.",
          "I'll add the composite index docs to the wiki.",
        ],
      },
      {
        author: teamNames[7],
        texts: ["Checklist looks solid, let's roll it out."],
      },
    ],
  },
  {
    id: "c-hr",
    type: "channel",
    name: "hr-updates",
    topic: "People ops, benefits & policies",
    unread: 0,
    day: "Today",
    messages: [
      msg("m1", teamNames[0], "10:12 AM", "Open enrollment for the upgraded health & dental plan closes next Friday — please review the benefits portal before then."),
      msg("m2", teamNames[2], "10:20 AM", "Does the upgraded plan cover vision as well?"),
      msg("m3", teamNames[0], "10:23 AM", "Yes! Vision + dental both included in the new base tier, no action needed if you keep the default."),
      msg("m4", "", "10:30 AM", "Great, thanks for confirming.", undefined, true),
    ],
    replies: [
      {
        author: teamNames[0],
        texts: [
          "Enrollment guide PDF just uploaded to the files tab.",
          "Let me know if anyone needs a 1:1 benefits walkthrough.",
        ],
      },
    ],
  },
  {
    id: "d-ava",
    type: "dm",
    name: teamNames[1] || "Ava Meyer",
    topic: "Recruiter · People Ops",
    online: true,
    unread: 1,
    day: "Today",
    messages: [
      msg("m1", teamNames[1] || "Ava Meyer", "11:04 AM", "Hi! The UI/UX candidate portfolio you've been waiting for just landed in the recruitment board. Have a look when you get a sec."),
      msg("m2", "", "11:06 AM", "Amazing — checking it now. Did the technical task come back as well?", undefined, true),
      msg("m3", teamNames[1] || "Ava Meyer", "11:08 AM", "Yes, just got the completed task 10 minutes ago. Looks strong, Figma prototype is really polished.", [
        { icon: "thumbs", count: 2 },
      ]),
      msg("m4", "", "11:10 AM", "Let's move them to the interview pool — book a 30 min slot Thursday?", undefined, true),
    ],
    replies: [
      {
        author: teamNames[1] || "Ava Meyer",
        texts: [
          "Done — calendar invite sent for Thursday 2:30 PM.",
          "I'll send over the interview prep doc today.",
        ],
      },
    ],
  },
  {
    id: "d-ravi",
    type: "dm",
    name: teamNames[6] || "Ravi Patel",
    topic: "Backend Engineer",
    online: false,
    away: true,
    unread: 0,
    day: "Yesterday",
    messages: [
      msg("m1", teamNames[6] || "Ravi Patel", "6:12 PM", "The Overtime export script is fixed. It was a timezone rounding bug on the date aggregator."),
      msg("m2", "", "6:15 PM", "Oh nice catch. Was it the DST edge case again?", undefined, true),
      msg("m3", teamNames[6] || "Ravi Patel", "6:18 PM", "Exactly. Always that one. I've added a regression test so we don't hit it a third time."),
      msg("m4", "", "6:20 PM", "Legend. Ship it tomorrow during the window.", undefined, true),
    ],
    replies: [
      {
        author: teamNames[6] || "Ravi Patel",
        texts: [
          "Deployed — looks clean on staging too.",
        ],
      },
    ],
  },
];

export const ME_NAME = ME;
