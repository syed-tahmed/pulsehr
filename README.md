# PulseHR

Multi-tenant HR platform for companies of roughly 40–60 employees. Employee records, attendance, leave, notices, light recruitment and reporting in one place.

> **Status: UI prototype.** Every screen runs on generated mock data. There is no backend, database or authentication yet, and nothing persists — refreshing the browser resets all changes. See [Current state](#current-state) before planning any work.

---

## Table of contents

- [Current state](#current-state)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [How the mock data works](#how-the-mock-data-works)
- [Known issues](#known-issues)
- [Where we're going](#where-were-going)
- [Conventions](#conventions)
- [Contributing](#contributing)
- [Documentation](#documentation)
- [Licence](#licence)

---

## Current state

| Area | Status | Notes |
| --- | --- | --- |
| UI & visual design | 🟢 85% | 19 screens designed and navigable; empty and error states missing |
| Frontend engineering | 🟡 30% | Components exist; no routing, data layer or tests |
| Backend & API | 🔴 0% | Not started |
| Database | 🔴 0% | Not started |
| Auth & permissions | 🔴 0% | Not started |
| DevOps & CI/CD | 🔴 5% | Builds locally; nothing deployed |
| Billing & onboarding | 🔴 0% | Not started |

### What works today

- All 19 screens, navigable via the sidebar
- Light / dark mode, responsive layout, mobile drawer
- Dashboard with KPI cards, workforce trend, hires vs exits, department breakdown
- Employee directory with search, filters and pagination
- Attendance: daily, monthly, leave, overtime and shift views
- Recruitment: job listings, applications, postings
- Notices, projects, tickets, meetings, reports
- TypeScript strict mode passes with zero errors; production build succeeds

"Works" means **works in browser memory until refresh**. Every add, edit and approve updates local React state only.

### What does not exist

Backend API · database · login, roles and permissions · multi-tenancy · persistence · URL routing · file uploads · email and notifications · tests · CI/CD · deployment · billing.

---

## Tech stack

**Today**

- [React 19](https://react.dev) + TypeScript 5.9 (strict)
- [Vite 7](https://vite.dev) — dev server and build
- [Tailwind CSS 4](https://tailwindcss.com) — styling, class-based dark mode
- [Recharts 3](https://recharts.org) — charts
- [lucide-react](https://lucide.dev) — icons
- `clsx` + `tailwind-merge` — the `cn()` helper in `src/utils/cn.ts`

**Planned** (see ADR-0001 once written)

- NestJS API · PostgreSQL 16+ with row-level security · Drizzle ORM · Redis + BullMQ · S3-compatible object storage · Stripe Billing · Sentry

---

## Getting started

**Requirements:** Node.js 20.19+ or 22.12+ (Vite 7 requirement) and npm.

```bash
git clone <repo-url>
cd interactive-hr-analytics-dashboard
npm install
npm run dev
```

Open http://localhost:5173.

No `.env` file is needed yet — there are no external services to configure.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npx tsc --noEmit` | Typecheck (should report zero errors) |

> `vite-plugin-singlefile` currently inlines the whole app into one `dist/index.html` (~1 MB). Handy for sending a demo to someone, wrong for production — this is scheduled for removal (see [Known issues](#known-issues), F-04).

---

## Project structure

```
.
├── index.html              # Vite entry; loads Inter from Google Fonts
├── vite.config.ts          # react + tailwind + singlefile plugins; @/* → src/*
├── tsconfig.json           # strict, noUnusedLocals, noUnusedParameters
├── public/images/          # 3 photos used by the meeting-room mock
└── src/
    ├── main.tsx            # React root
    ├── App.tsx             # app shell, Overview dashboard, 19-way page switch
    ├── index.css           # Tailwind 4 + dark-mode variant
    ├── utils/cn.ts         # clsx + tailwind-merge helper
    ├── components/         # 19 files — screens and shared widgets
    │   ├── Sidebar.tsx         # grouped nav + mobile drawer; exports the Page type
    │   ├── Header.tsx          # global search, dark-mode toggle
    │   ├── KpiCard.tsx  FilterBar.tsx  Charts.tsx  EmployeeTable.tsx
    │   ├── EmployeesPage.tsx  SalaryPage.tsx  ProfilePage.tsx
    │   ├── AttendancePage.tsx  # daily · monthly · leave · overtime · shift (992 lines)
    │   ├── HrTabPage.tsx       # jobs · applications · recruitment (1,201 lines)
    │   ├── ProjectPage.tsx  TicketPage.tsx  NoticePage.tsx  ReportsPage.tsx
    │   └── MeetingPage.tsx  RoomView.tsx  MessagePage.tsx  EmailPage.tsx
    └── data/               # 9 mock modules — to become the seed script, then be deleted
        ├── hrData.ts           # 64 employees + 365 days of metrics
        ├── attendanceData.ts  hrTabData.ts  projectData.ts  ticketData.ts
        └── noticeData.ts  meetingData.ts  chatData.ts  emailData.ts
```

### Navigation

There is no router. `App.tsx` holds a single `useState<Page>` and renders the matching screen; `Page` is a union type exported from `Sidebar.tsx`. Adding a screen means extending that union and adding a branch. This is temporary — React Router is the first structural change (F-05).

---

## How the mock data works

`src/data/hrData.ts` is the root fixture. It uses a seeded pseudo-random generator (`mulberry32`) so the data is **deterministic** — the same employees and the same charts on every reload, which keeps demos and screenshots stable.

It exports:

- `EMPLOYEES` — 64 generated employees
- `METRICS` — 365 days of per-department headcount, attendance, hires, exits and overtime
- Helpers: `filterMetrics`, `computeKpis`, `bucketMetrics`, `deptBreakdown`

Every other fixture builds on top of it — `attendanceData.ts`, `projectData.ts` and `ticketData.ts` all import `EMPLOYEES` so names stay consistent across screens.

**Components import these fixtures directly.** That is the main thing to change before any backend work: introduce `src/api/` as a data-access layer so screens never reach into `src/data/` again (F-08).

---

## Known issues

Ranked by severity. IDs match the handover document.

### Critical

| ID | Issue |
| --- | --- |
| A-01 | **Nothing is saved.** All state lives in React; a refresh discards every change. |
| A-02 | **No login or roles.** Anyone who opens the app sees every salary. The Logout button has no handler. |
| A-03 | **Pay figures computed in the browser.** Payslips are `salary / 12` written to a text file client-side. Must come from the server. |

### High

| ID | Issue |
| --- | --- |
| A-04 | **No router.** A 19-branch ternary picks the screen — no URLs, no back button, no shareable links. |
| A-05 | **Profile always shows the same person.** `ProfilePage.tsx:252` does `const emp = EMPLOYEES[0]`. |
| A-06 | **Single-file build.** `vite-plugin-singlefile` prevents code splitting and caching. |
| A-07 | **Inconsistent vocabulary and dates.** Departments differ between modules; `"Part Time"` vs `"Part-Time"`; dates stored as display strings in three formats; `"(GMT+6)"` hard-coded in 10 places. |

### Medium

| ID | Issue |
| --- | --- |
| A-08 | Payroll and Settings appear in the sidebar but lead nowhere. |
| A-09 | Demo company simulates ~292 staff; the target customer has 40–60. Notice content is lorem ipsum. |
| A-10 | `HrTabPage` is 1,201 lines with 37 `useState` calls; `AttendancePage` is 992 lines. Split before wiring APIs. |
| A-11 | The notice editor is not real rich text — bold/italic restyle the whole textarea. |
| A-12 | No linting, formatting, tests, CI or environment config. |

---

## Where we're going

Six phases, roughly 20 weeks to a private beta.

| Phase | Weeks | Focus |
| --- | --- | --- |
| 0 · Foundations | 1–2 | Repo hygiene, routing, API seam, decision records |
| 1 · Platform core | 3–6 | Postgres + row-level security, auth, orgs, roles, employees |
| 2 · Time & leave | 7–10 | Schedules, shifts, clock in/out, leave policies and accruals |
| 3 · Engagement | 11–14 | Notices, recruitment, compensation, server-side reports |
| 4 · SaaS readiness | 15–17 | Self-serve signup, Stripe billing, admin console |
| 5 · Hardening | 18–20 | Security review, load test, backups, pilot onboarding |

**v1 scope is six modules:** employees · attendance · leave · notices · light recruitment · reports.

**Deferred to v1.1:** projects, tickets (repositioned as an HR helpdesk).
**Cut:** the in-app chat and email client — customers already have Slack/Teams and Gmail/Outlook.
**Integrated, not built:** meetings, via Google Calendar or Outlook.

Statutory payroll will not be built. Compensation is stored and **exported** to the customer's payroll provider; tax, pensions and government filing are a regulated product of their own.

---

## Conventions

### Multi-tenancy

Every customer company is a tenant. One database, an `org_id` column on every tenant-owned table, and isolation enforced **inside Postgres with row-level security** — not only in application code. A forgotten `WHERE org_id = …` then returns zero rows instead of another company's payroll.

Every new tenant table needs three things: the `org_id` column, an RLS policy, and an isolation test. CI fails without them.

### Data

- **UUIDv7** primary keys — sortable by time, safe to expose in URLs
- `timestamptz` in UTC everywhere; timezone stored per location and per employee
- Money as `bigint` minor units plus a `char(3)` currency code — never floats
- **Effective-dated** records for anything that changes over time (salary, job title, manager): insert a new row, never overwrite
- **Append-only ledgers** for leave balances and the audit log — a balance is the sum of its entries, not a mutable column
- `created_at`, `updated_at`, `created_by`, `deleted_at` on every table
- Lookup tables rather than Postgres enums where tenants customise the values

### Code

- TypeScript strict mode; no `any` without a comment explaining why
- Conventional Commits (`feat:`, `fix:`, `chore:`)
- Short-lived branches merged within 1–3 days; pull requests under ~400 changed lines
- Any significant technical choice gets an ADR in `docs/adr/`
- AI-assisted development is encouraged — AI-written code gets exactly the same review as human code, and migrations, auth and permission checks are reviewed line by line

### Definition of Done

- [ ] Code reviewed; CI green (typecheck, lint, tests, build)
- [ ] New tenant tables have `org_id`, an RLS policy and an isolation test
- [ ] Endpoint documented in OpenAPI; frontend client regenerated
- [ ] Loading, empty, error and forbidden states handled in the UI
- [ ] Create / update / delete of HR data writes an audit entry
- [ ] No secrets in code; configuration via environment variables
- [ ] Deployed to staging

---

## Contributing

1. Branch from `main`: `git checkout -b feat/leave-accrual`
2. Keep the pull request small and focused
3. `npx tsc --noEmit` and the build must pass
4. Describe what changed and how you tested it

**Never copy production HR data into staging or a local machine.** Use the seed script.

---

## Documentation

| Document | What it covers |
| --- | --- |
| `docs/PulseHR-Handover-Roadmap.pdf` | Full handover: status, audit findings, architecture, database design, API contract, 20-week roadmap |
| `docs/adr/` | Architecture decision records (ADR-0001 backend stack, ADR-0002 tenancy model) |

---

## Licence

Proprietary. All rights reserved. Not for distribution outside the PulseHR team.
