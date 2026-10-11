import { useEffect, useState } from "react";
import {
  ChevronLeft,
  Search,
  Plus,
  MoreHorizontal,
  Download,
  CalendarClock,
  CalendarCheck2,
  Users,
  Timer,
  Hourglass,
  AlertCircle,
  X,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_RECRUITMENTS,
  type JobListing,
  type JobApplication,
  type RecruitmentPosting,
  type HrJobType,
} from "../data/hrTabData";
import { Avatar } from "./EmployeesPage";

export type HrSubPage = "job" | "application" | "recruitment";

interface Props {
  subPage: HrSubPage;
  headerSearch: string;
}

/* ---------------- Stat Cards for Job View ---------------- */

function StatCardSimple({
  label,
  value,
  icon: Icon,
  className,
  iconClass,
}: {
  label: string;
  value: number | string;
  icon: typeof Users;
  className: string;
  iconClass: string;
}) {
  return (
    <div
      className={cn(
        "animate-fade-up flex items-center gap-4 rounded-2xl border p-5 transition-transform duration-300 hover:-translate-y-0.5",
        className
      )}
    >
      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-xl bg-white/80 shadow-sm dark:bg-white/10",
          iconClass
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{label}</p>
        <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}

/* ---------------- Action Menu ---------------- */

function ActionMenuGeneric({
  open,
  onToggle,
  onEdit,
  onDelete,
}: {
  open: boolean;
  onToggle: () => void;
  onEdit?: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        aria-label="Row actions"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Edit / View
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <XCircle className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Resume Downloader ---------------- */

function downloadApplicantResume(app: JobApplication) {
  const resumeText = [
    `RESUME / CURRICULUM VITAE`,
    `========================================`,
    `Name         : ${app.name}`,
    `Application  : ${app.applicationNumber}`,
    `Email        : ${app.email}`,
    `Phone        : ${app.number}`,
    `Department   : ${app.department}`,
    `Target Role  : ${app.role}`,
    `Job Type     : ${app.jobType}`,
    `Status       : ${app.status}`,
    `========================================`,
    ``,
    `PROFESSIONAL SUMMARY:`,
    `Dedicated ${app.role} specialist with strong background in ${app.department} systems, agile development, and cross-functional team execution.`,
    ``,
    `CORE COMPETENCIES:`,
    `• ${app.role} Architecture & Implementation`,
    `• Modern Tooling & Clean Code Standards`,
    `• Collaborative Agile Sprint Workflows`,
    ``,
    `Generated via PulseHR Recruitment Portal`,
  ].join("\n");

  const blob = new Blob([resumeText], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Resume-${app.name.replace(/\s+/g, "_")}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------------- Add Application Modal ---------------- */

function AddApplicationModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (app: JobApplication) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("013456789");
  const [department, setDepartment] = useState("Developer");
  const [role, setRole] = useState("Java");
  const [jobType, setJobType] = useState<"Full Time" | "Part-Time" | "Intern">("Full Time");

  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Candidate Application</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Applicant Name</label>
            <input className={inputCls} placeholder="e.g. Jane Cooper" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Email</label>
            <input className={inputCls} placeholder="e.g. jane.cooper@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Department</label>
              <input className={inputCls} value={department} onChange={(e) => setDepartment(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Role</label>
              <input className={inputCls} value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Phone</label>
              <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Job Type</label>
              <select className={inputCls} value={jobType} onChange={(e) => setJobType(e.target.value as any)}>
                <option>Full Time</option>
                <option>Part-Time</option>
                <option>Intern</option>
              </select>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            onClick={() => {
              if (name.trim()) {
                onAdd({
                  id: `app-${Date.now()}`,
                  applicationNumber: "#D1234",
                  name: name.trim(),
                  email: email || `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
                  number: phone,
                  department,
                  role,
                  jobType,
                  status: "Under Review",
                });
                onClose();
              }
            }}
            disabled={!name.trim()}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow dark:bg-emerald-500 dark:text-slate-950"
          >
            Submit Application
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Add Job Modal ---------------- */

function AddJobModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (job: JobListing) => void;
}) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Developer");
  const [role, setRole] = useState("Web");
  const [jobType, setJobType] = useState<HrJobType>("Full Time");
  const [vacancies, setVacancies] = useState(3);

  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create New Job Opening</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Job Title</label>
            <input className={inputCls} placeholder="e.g. Senior Frontend Developer" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Department</label>
              <input className={inputCls} value={department} onChange={(e) => setDepartment(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Role</label>
              <input className={inputCls} value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Job Type</label>
              <select className={inputCls} value={jobType} onChange={(e) => setJobType(e.target.value as any)}>
                <option>Full Time</option>
                <option>Part Time</option>
                <option>Intern</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Vacancies</label>
              <input type="number" className={inputCls} value={vacancies} onChange={(e) => setVacancies(Number(e.target.value))} />
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            onClick={() => {
              if (title.trim()) {
                onAdd({
                  id: `job-${Date.now()}`,
                  title: title.trim(),
                  department,
                  role,
                  jobType,
                  vacancies,
                  status: "Open",
                  expireDate: "20/03/25",
                });
                onClose();
              }
            }}
            disabled={!title.trim()}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow dark:bg-emerald-500 dark:text-slate-950"
          >
            Create Job
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Job Description View ---------------- */

function JobDescriptionView({
  rec,
  onBack,
  onEdit,
  onApply,
}: {
  rec: RecruitmentPosting;
  onBack: () => void;
  onEdit: () => void;
  onApply: () => void;
}) {
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-lg font-bold text-slate-900 transition hover:text-slate-600 dark:text-white dark:hover:text-slate-300"
        >
          <ChevronLeft className="h-5 w-5" />
          Back
        </button>
        <button
          onClick={onEdit}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
        >
          <CheckCircle2 className="h-4 w-4" />
          Edit Form
        </button>
      </div>

      {/* Hero card */}
      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-gradient-to-br from-violet-500 to-indigo-600 p-7 text-white shadow-lg shadow-indigo-500/20 dark:from-emerald-600 dark:to-teal-700 dark:shadow-emerald-500/10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wide backdrop-blur">
              {rec.workingHours} · {rec.status}
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">{rec.position}</h1>
            <p className="mt-1 text-sm text-white/80">{rec.department} · {rec.location}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/70">Offered salary</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{rec.salary}</p>
            <p className="text-xs text-white/70">{rec.experience} experience</p>
          </div>
        </div>
      </div>

      {/* Meta chips */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Applicant No.", value: rec.applicantNumber },
          { label: "Date of Application", value: rec.dateOfApplication },
          { label: "Starting Date", value: rec.startDate },
          { label: "Ending Date", value: rec.endDate },
        ].map((m) => (
          <div
            key={m.label}
            className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">{m.label}</p>
            <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Skills & Requirements */}
        <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Skills &amp; Requirements
          </h3>
          <ul className="mt-4 space-y-3.5">
            {rec.skills.map((s, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* What we offer */}
        <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">What we offer</h3>
          <ul className="mt-4 space-y-3.5">
            {rec.offers.map((o, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-500" />
                {o}
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-200">{rec.vacancies} open position{rec.vacancies === 1 ? "" : "s"}</span>{" "}
            · applications close {rec.endDate}. Shortlisted candidates will be
            contacted within 5 business days.
          </div>
        </div>
      </div>

      {/* Apply CTA */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={onApply}
          className="rounded-xl bg-slate-900 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
        >
          Apply for this position
        </button>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          By applying you agree to share your resume with the hiring team.
        </span>
      </div>
    </div>
  );
}

/* ---------------- Recruitment Form View (Screenshot 4) ---------------- */

function RecruitmentFormView({
  initial,
  onBack,
  onSave,
}: {
  initial: RecruitmentPosting | null;
  onBack: () => void;
  onSave: (rec: RecruitmentPosting) => void;
}) {
  const [position, setPosition] = useState(initial?.position ?? "UI/UX Designer");
  const [startDate, setStartDate] = useState(initial?.startDate ?? "10/3/2025");
  const [endDate, setEndDate] = useState(initial?.endDate ?? "17/3/2025");
  const [skills, setSkills] = useState<string[]>(
    initial?.skills ?? [
      "Well understanding of Design System, including auto layout, components, and variants (Optional).",
      "Must have good knowledge of Figma Design.",
      "Must have good knowledge of Figma Design.",
      "Ability to work independently and as a part of a team",
    ]
  );
  const [skillDraft, setSkillDraft] = useState("");

  const [vacancies, setVacancies] = useState(initial?.vacancies ?? 2);
  const [experience, setExperience] = useState(initial?.experience ?? "2-3 year");
  const [salary, setSalary] = useState(initial?.salary ?? "30,000-40,000 BDT");
  const [workingHours, setWorkingHours] = useState(initial?.workingHours ?? "Full Time");

  const [offers, setOffers] = useState<string[]>(
    initial?.offers ?? [
      "Working Hours: 10:00 am – 6:00 pm (Full Time)",
      "Festival bonuses: 2",
      "Salary review yearly",
      "Lunch Facilities: Fully Subsidized",
    ]
  );
  const [offerDraft, setOfferDraft] = useState("");
  const [location, setLocation] = useState(initial?.location ?? "Mirpur-2, Dhaka. Onsite");

  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

  return (
    <div className="space-y-7">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-lg font-bold text-slate-900 transition hover:text-slate-600 dark:text-white dark:hover:text-slate-300"
      >
        <ChevronLeft className="h-5 w-5" />
        Back
      </button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Form</h1>
      </div>

      {/* Position & Dates Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-[1fr_280px_280px]">
        <div>
          <label className="mb-2 block text-sm font-bold text-emerald-600 dark:text-emerald-400">
            Position
          </label>
          <input
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="Design app UI"
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold text-blue-600 dark:text-blue-400">
            Starting Date
          </label>
          <div className="relative">
            <input
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="10/3/2025"
              className={cn(inputCls, "pr-11")}
            />
            <CalendarClock className="pointer-events-none absolute right-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-blue-500" />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold text-rose-700 dark:text-rose-400">
            Ending Date
          </label>
          <div className="relative">
            <input
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="17/3/2025"
              className={cn(inputCls, "pr-11")}
            />
            <CalendarCheck2 className="pointer-events-none absolute right-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-rose-600" />
          </div>
        </div>
      </div>

      {/* Skills & Recruitment List */}
      <div>
        <p className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
          Skills & Recruitment
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          {skills.map((s, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <span>{s}</span>
              <button
                onClick={() => setSkills(skills.filter((_, idx) => idx !== i))}
                className="rounded p-1 text-slate-300 transition hover:text-rose-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <div className="flex items-center gap-2 bg-white px-4 py-2.5 dark:bg-slate-900">
            <input
              value={skillDraft}
              onChange={(e) => setSkillDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && skillDraft.trim()) {
                  setSkills([...skills, skillDraft.trim()]);
                  setSkillDraft("");
                }
              }}
              placeholder="Add skill requirement..."
              className="w-full bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none dark:text-slate-200"
            />
            <button
              onClick={() => {
                if (skillDraft.trim()) {
                  setSkills([...skills, skillDraft.trim()]);
                  setSkillDraft("");
                }
              }}
              className="shrink-0 text-xs font-bold text-violet-600 transition hover:text-violet-800 dark:text-violet-400"
            >
              + Add
            </button>
          </div>
        </div>
      </div>

      {/* 4 Small Info Inputs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-200">
            Number of Vacancies:
          </label>
          <input
            type="number"
            value={vacancies}
            onChange={(e) => setVacancies(Number(e.target.value))}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-200">
            Experience
          </label>
          <input
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-200">
            Salary
          </label>
          <input
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800 dark:text-slate-200">
            Working Hours:
          </label>
          <input
            value={workingHours}
            onChange={(e) => setWorkingHours(e.target.value)}
            className={cn(inputCls, "bg-slate-50/70 dark:bg-slate-800/50")}
          />
        </div>
      </div>

      {/* What we offer */}
      <div>
        <p className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
          What we offer :
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          {offers.map((o, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <span>{o}</span>
              <button
                onClick={() => setOffers(offers.filter((_, idx) => idx !== i))}
                className="rounded p-1 text-slate-300 transition hover:text-rose-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <div className="flex items-center gap-2 bg-white px-4 py-2.5 dark:bg-slate-900">
            <input
              value={offerDraft}
              onChange={(e) => setOfferDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && offerDraft.trim()) {
                  setOffers([...offers, offerDraft.trim()]);
                  setOfferDraft("");
                }
              }}
              placeholder="Add perk or offer..."
              className="w-full bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none dark:text-slate-200"
            />
            <button
              onClick={() => {
                if (offerDraft.trim()) {
                  setOffers([...offers, offerDraft.trim()]);
                  setOfferDraft("");
                }
              }}
              className="shrink-0 text-xs font-bold text-violet-600 transition hover:text-violet-800 dark:text-violet-400"
            >
              + Add
            </button>
          </div>
        </div>
      </div>

      {/* Location */}
      <div>
        <p className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
          Location:
        </p>
        <div className="relative">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={cn(inputCls, "pr-11")}
          />
          <button
            onClick={() => setLocation("Mirpur-2, Dhaka. Onsite")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-violet-600 transition hover:bg-violet-50 dark:text-violet-400"
            title="Reset location"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={() => {
          onSave({
            id: initial?.id ?? `rec-${Date.now()}`,
            title: position,
            department: "Design Department",
            applicantNumber: initial?.applicantNumber ?? "ACD14567",
            dateOfApplication: initial?.dateOfApplication ?? "4,March 2025",
            status: "Published",
            position,
            startDate,
            endDate,
            skills,
            vacancies,
            experience,
            salary,
            workingHours,
            offers,
            location,
          });
        }}
        className="rounded-xl bg-slate-900 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:shadow-emerald-500/20 dark:hover:bg-emerald-400"
      >
        Save
      </button>
    </div>
  );
}

/* ---------------- Main HR Tab Component ---------------- */

export default function HrTabPage({ subPage, headerSearch }: Props) {
  const [jobs, setJobs] = useState<JobListing[]>(INITIAL_JOBS);
  const [applications, setApplications] = useState<JobApplication[]>(INITIAL_APPLICATIONS);
  const [recruitments, setRecruitments] = useState<RecruitmentPosting[]>(INITIAL_RECRUITMENTS);

  const [nameQuery, setNameQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [jobTypeFilter, setJobTypeFilter] = useState("All");

  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [showAddApplication, setShowAddApplication] = useState(false);
  const [showAddJob, setShowAddJob] = useState(false);

  // Form mode for recruitment
  const [editingRecruitment, setEditingRecruitment] = useState<RecruitmentPosting | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  // Job description view
  const [viewingRecruitment, setViewingRecruitment] = useState<RecruitmentPosting | null>(null);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const h = () => setMenuFor(null);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  const selectCls =
    "cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 [&>option]:dark:bg-slate-900";

  const effectiveQuery = (nameQuery || headerSearch).trim().toLowerCase();

  function renderFilterBar(extraButton?: React.ReactNode) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={nameQuery}
            onChange={(e) => setNameQuery(e.target.value)}
            placeholder="Employee Name"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        <select
          className={selectCls}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="All">Select Type</option>
          <option value="Developer">Developer</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
        </select>
        <select
          className={selectCls}
          value={jobTypeFilter}
          onChange={(e) => setJobTypeFilter(e.target.value)}
        >
          <option value="All">Job Type</option>
          <option value="Full Time">Full Time</option>
          <option value="Part Time">Part Time</option>
          <option value="Intern">Intern</option>
        </select>
        <button
          className="rounded-xl bg-slate-900 p-2.5 text-white shadow-sm transition hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          aria-label="Filter search"
        >
          <Search className="h-4.5 w-4.5" />
        </button>

        <div className="ml-auto flex items-center gap-3">
          {extraButton}
        </div>
      </div>
    );
  }

  // ---------------- SubView 4: Job Description mode ----------------
  if (viewingRecruitment && !isFormOpen) {
    return (
      <JobDescriptionView
        rec={viewingRecruitment}
        onBack={() => setViewingRecruitment(null)}
        onEdit={() => {
          setEditingRecruitment(viewingRecruitment);
          setIsFormOpen(true);
        }}
        onApply={() => {
          setApplications((list) => [
            {
              id: `app-${Date.now()}`,
              applicationNumber: "#D1234",
              name: "You (Candidate)",
              email: "candidate@example.com",
              number: "013456789",
              department: viewingRecruitment.department,
              role: viewingRecruitment.position,
              jobType: viewingRecruitment.workingHours === "Full Time" ? "Full Time" : "Part-Time",
              status: "Under Review",
            },
            ...list,
          ]);
          setAppliedIds((prev) => new Set(prev).add(viewingRecruitment.id));
          setViewingRecruitment(null);
        }}
      />
    );
  }

  // ---------------- SubView 4: Recruitment Form mode ----------------
  if (isFormOpen) {
    return (
      <RecruitmentFormView
        initial={editingRecruitment}
        onBack={() => {
          setIsFormOpen(false);
          setEditingRecruitment(null);
          setViewingRecruitment(null);
        }}
        onSave={(updated) => {
          setRecruitments((list) => {
            const exists = list.some((r) => r.id === updated.id);
            return exists ? list.map((r) => (r.id === updated.id ? updated : r)) : [updated, ...list];
          });
          setIsFormOpen(false);
          setEditingRecruitment(null);
          setViewingRecruitment(updated);
        }}
      />
    );
  }

  // ---------------- Render based on subPage ----------------
  return (
    <div className="space-y-6">
      {/* ---------------- SubView 1: JOB ---------------- */}
      {subPage === "job" && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Job</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage department openings, roles, and open vacancy allocations
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCardSimple
              label="Overtime Employee"
              value={100}
              icon={Users}
              className="border-violet-200/70 bg-violet-50 dark:border-violet-500/20 dark:bg-violet-500/10"
              iconClass="text-violet-600 dark:text-violet-400"
            />
            <StatCardSimple
              label="Overtime Hours"
              value={15}
              icon={Timer}
              className="border-orange-200/70 bg-orange-50 dark:border-orange-500/20 dark:bg-orange-500/10"
              iconClass="text-orange-600 dark:text-orange-400"
            />
            <StatCardSimple
              label="Pending Request"
              value={65}
              icon={Hourglass}
              className="border-indigo-200/70 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/10"
              iconClass="text-indigo-600 dark:text-indigo-400"
            />
            <StatCardSimple
              label="Reject"
              value={20}
              icon={AlertCircle}
              className="border-emerald-200/70 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10"
              iconClass="text-emerald-600 dark:text-emerald-400"
            />
          </div>

          {renderFilterBar(
            <button
              onClick={() => setShowAddJob(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-4 w-4" />
              Add Application
            </button>
          )}

          <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                    {["Job Title", "Department", "Role", "Job Type", "Vacancies", "Status", "Expire Date", "Action"].map((h) => (
                      <th key={h} className={cn("px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500", h === "Action" && "text-right")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {jobs
                    .filter((j) =>
                      (!effectiveQuery || j.title.toLowerCase().includes(effectiveQuery) || j.department.toLowerCase().includes(effectiveQuery)) &&
                      (typeFilter === "All" || j.department.toLowerCase().includes(typeFilter.toLowerCase())) &&
                      (jobTypeFilter === "All" || j.jobType === jobTypeFilter)
                    )
                    .map((j) => (
                      <tr key={j.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-100">{j.title}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{j.department}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{j.role}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={cn(
                              "font-bold",
                              j.jobType === "Full Time"
                                ? "text-rose-700 dark:text-rose-400"
                                : j.jobType === "Part Time"
                                  ? "text-violet-600 dark:text-violet-400"
                                  : "text-slate-800 dark:text-slate-200"
                            )}
                          >
                            {j.jobType}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-bold tabular-nums text-slate-800 dark:text-slate-200">{j.vacancies}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{j.status}</td>
                        <td className="px-5 py-3.5 text-slate-500 tabular-nums dark:text-slate-400">{j.expireDate}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end">
                            <ActionMenuGeneric
                              open={menuFor === j.id}
                              onToggle={() => setMenuFor(menuFor === j.id ? null : j.id)}
                              onDelete={() => setJobs(jobs.filter((item) => item.id !== j.id))}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ---------------- SubView 2: JOB APPLICATION ---------------- */}
      {subPage === "application" && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Application</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Review candidate incoming applications and download resumes
              </p>
            </div>
          </div>

          {renderFilterBar(
            <button
              onClick={() => setShowAddApplication(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-4 w-4" />
              Add Application
            </button>
          )}

          <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left dark:border-slate-800 dark:bg-slate-800/40">
                    {["Application Number", "Name", "Email", "Number", "Department", "Role", "Job Type", "Resume", "Action"].map((h) => (
                      <th key={h} className={cn("px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500", (h === "Resume" || h === "Action") && "text-center")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {applications
                    .filter((a) =>
                      (!effectiveQuery || a.name.toLowerCase().includes(effectiveQuery) || a.email.toLowerCase().includes(effectiveQuery)) &&
                      (typeFilter === "All" || a.department.toLowerCase().includes(typeFilter.toLowerCase())) &&
                      (jobTypeFilter === "All" || a.jobType.includes(jobTypeFilter))
                    )
                    .map((a) => (
                      <tr key={a.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5 font-semibold text-slate-500 dark:text-slate-400">{a.applicationNumber}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={a.name} />
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{a.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{a.email}</td>
                        <td className="px-5 py-3.5 text-slate-600 tabular-nums dark:text-slate-300">{a.number}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{a.department}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{a.role}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={cn(
                              "font-bold",
                              a.jobType === "Full Time"
                                ? "text-rose-700 dark:text-rose-400"
                                : a.jobType.includes("Part")
                                  ? "text-violet-600 dark:text-violet-400"
                                  : "text-slate-800 dark:text-slate-200"
                            )}
                          >
                            {a.jobType}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <button
                            onClick={() => downloadApplicantResume(a)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                            title={`Download Resume for ${a.name}`}
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <ActionMenuGeneric
                            open={menuFor === a.id}
                            onToggle={() => setMenuFor(menuFor === a.id ? null : a.id)}
                            onDelete={() => setApplications(applications.filter((item) => item.id !== a.id))}
                          />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ---------------- SubView 3: JOBS - RECRUITMENT ---------------- */}
      {subPage === "recruitment" && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Jobs - Recruitment</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Published job recruitment postings, requirements and applicant pools
              </p>
            </div>
          </div>

          {renderFilterBar(
            <button
              onClick={() => {
                setEditingRecruitment(null);
                setIsFormOpen(true);
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-4 w-4" />
              Add Form
            </button>
          )}

          {/* 4 Column Cards Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recruitments
              .filter((r) =>
                (!effectiveQuery || r.title.toLowerCase().includes(effectiveQuery) || r.department.toLowerCase().includes(effectiveQuery)) &&
                (typeFilter === "All" || r.department.toLowerCase().includes(typeFilter.toLowerCase()) || r.title.toLowerCase().includes(typeFilter.toLowerCase())) &&
                (jobTypeFilter === "All" || r.workingHours === jobTypeFilter)
              )
              .map((r) => (
                <div
                  key={r.id}
                  className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{r.title}</h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{r.department}</p>
                    </div>
                    <ActionMenuGeneric
                      open={menuFor === r.id}
                      onToggle={() => setMenuFor(menuFor === r.id ? null : r.id)}
                      onEdit={() => {
                        setEditingRecruitment(r);
                        setIsFormOpen(true);
                        setMenuFor(null);
                      }}
                      onDelete={() => setRecruitments(recruitments.filter((item) => item.id !== r.id))}
                    />
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 dark:text-slate-500">Applicant Number</span>
                      <span className="font-semibold text-cyan-600 dark:text-cyan-400">{r.applicantNumber}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 dark:text-slate-500">Date of Application</span>
                      <span className="font-semibold text-rose-700 dark:text-rose-400">{r.dateOfApplication}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setViewingRecruitment(r)}
                    className={cn(
                      "mt-5 w-full rounded-xl py-2.5 text-xs font-bold transition",
                      r.status === "Published"
                        ? "bg-slate-950 text-white shadow hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    )}
                  >
                    {appliedIds.has(r.id) ? `${r.status} · Applied ✓` : r.status}
                  </button>
                </div>
              ))}
          </div>
        </>
      )}

      {/* Modals */}
      {showAddApplication && <AddApplicationModal onClose={() => setShowAddApplication(false)} onAdd={(a) => setApplications([a, ...applications])} />}
      {showAddJob && <AddJobModal onClose={() => setShowAddJob(false)} onAdd={(j) => setJobs([j, ...jobs])} />}
    </div>
  );
}
