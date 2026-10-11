import { useState } from "react";
import {
  ChevronLeft,
  Phone,
  Mail,
  MessageCircle,
  PenLine,
  Check,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import { EMPLOYEES, DEPT_COLORS } from "../data/hrData";

/* ---------------- brand icons (inline SVG) ---------------- */
type IconProps = { className?: string };

function FacebookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047v-2.66c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

function LinkedinIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.554V9h3.565v11.452z" />
    </svg>
  );
}

function WhatsappIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function YoutubeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

const AVATAR_BG = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-blue-600",
];

/* ---------------- shared UI ---------------- */

function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "animate-fade-up rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Edit / Save+Cancel control cluster */
function EditControls({
  editing,
  onEdit,
  onSave,
  onCancel,
}: {
  editing: boolean;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  if (!editing) {
    return (
      <button
        onClick={onEdit}
        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        aria-label="Edit"
        title="Edit"
      >
        <PenLine className="h-4 w-4" />
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={onCancel}
        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
        aria-label="Cancel"
        title="Cancel"
      >
        <X className="h-4 w-4" />
      </button>
      <button
        onClick={onSave}
        className="rounded-lg bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
        aria-label="Save"
        title="Save"
      >
        <Check className="h-4 w-4" />
      </button>
    </div>
  );
}

const fieldCls =
  "w-full max-w-[240px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-right text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

/** label/value row that swaps to an input in edit mode */
function FieldRow({
  label,
  value,
  editing,
  onChange,
}: {
  label: string;
  value: string;
  editing: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex min-h-[42px] items-center justify-between gap-4 py-1.5">
      <span className="shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>
      {editing ? (
        <input value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls} />
      ) : (
        <span className="text-right text-sm text-slate-500 dark:text-slate-400">{value}</span>
      )}
    </div>
  );
}

/**
 * Generic editable record section. Manages draft state + save/cancel.
 */
function useEditableRecord<T extends Record<string, string>>(initial: T) {
  const [data, setData] = useState<T>(initial);
  const [draft, setDraft] = useState<T>(initial);
  const [editing, setEditing] = useState(false);

  return {
    data,
    draft,
    editing,
    start: () => {
      setDraft(data);
      setEditing(true);
    },
    cancel: () => setEditing(false),
    save: () => {
      setData(draft);
      setEditing(false);
    },
    setField: (key: keyof T, v: string) => setDraft((d) => ({ ...d, [key]: v })),
  };
}

function EditableSection({
  title,
  fields,
  record,
  columns = 1,
  className,
}: {
  title: string;
  fields: { key: string; label: string }[];
  record: ReturnType<typeof useEditableRecord<Record<string, string>>>;
  columns?: 1 | 2;
  className?: string;
}) {
  const { data, draft, editing, start, cancel, save, setField } = record;
  const src = editing ? draft : data;
  return (
    <Card className={cn("p-6", className)}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
        <EditControls editing={editing} onEdit={start} onSave={save} onCancel={cancel} />
      </div>
      <div
        className={cn(
          "divide-y divide-slate-50 dark:divide-slate-800/60",
          columns === 2 && "grid grid-cols-1 gap-x-12 divide-y-0 md:grid-cols-2"
        )}
      >
        {fields.map((f) => (
          <FieldRow
            key={f.key}
            label={f.label}
            value={src[f.key] ?? ""}
            editing={editing}
            onChange={(v) => setField(f.key, v)}
          />
        ))}
      </div>
      {editing && (
        <div className="mt-4 flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            onClick={cancel}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={save}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            Save Changes
          </button>
        </div>
      )}
    </Card>
  );
}

/* ---------------- page ---------------- */

interface Props {
  onBack: () => void;
}

export default function ProfilePage({ onBack }: Props) {
  const emp = EMPLOYEES[0];

  /* ------ identity (name / role) ------ */
  const identity = useEditableRecord<Record<string, string>>({
    name: emp.name,
    role: emp.role,
  });

  /* ------ about me ------ */
  const [about, setAbout] = useState(
    `Hello, I'm ${emp.name} — ${emp.role} in the ${emp.dept} team. I love turning complex problems into simple, beautiful and intuitive solutions, and I care deeply about craft, collaboration and continuous learning.`
  );
  const [aboutDraft, setAboutDraft] = useState(about);
  const [aboutEditing, setAboutEditing] = useState(false);

  /* ------ personal info ------ */
  const personal = useEditableRecord<Record<string, string>>({
    fullName: emp.name,
    employeeId: emp.id,
    gender: emp.gender,
    address: "New York, USA",
    dob: "21 Sep 1990",
    shift: "Day",
    email: emp.email,
    phone: emp.phone,
  });

  /* ------ bank info ------ */
  const bank = useEditableRecord<Record<string, string>>({
    account: "0259 6321 5892 0521",
    bankName: "World Bank",
    branch: "Michigan, USA",
    cycle: "Monthly",
  });

  /* ------ education ------ */
  const education = useEditableRecord<Record<string, string>>({
    university: "DIU",
    department: "CSE",
    degree: "B.Sc. in Computer Science",
    year: "2019 – 2023",
  });

  /* ------ social media ------ */
  const socialMeta = [
    { key: "facebook", icon: FacebookIcon, color: "text-[#1877F2]", bg: "bg-[#1877F2]/10" },
    { key: "instagram", icon: InstagramIcon, color: "text-[#E4405F]", bg: "bg-[#E4405F]/10" },
    { key: "linkedin", icon: LinkedinIcon, color: "text-[#0A66C2]", bg: "bg-[#0A66C2]/10" },
    { key: "whatsapp", icon: WhatsappIcon, color: "text-[#25D366]", bg: "bg-[#25D366]/10" },
    { key: "youtube", icon: YoutubeIcon, color: "text-[#FF0000]", bg: "bg-[#FF0000]/10" },
  ] as const;

  const social = useEditableRecord<Record<string, string>>({
    facebook: "https://www.facebook.com",
    instagram: "https://www.instagram.com",
    linkedin: "https://www.linkedin.com",
    whatsapp: "https://www.whatsapp.com",
    youtube: "https://www.youtube.com",
  });

  const displayName = identity.data.name;
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 3);
  const memberSince = emp.joined.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* heading */}
      <div className="flex items-center gap-2">
        <button
          onClick={onBack}
          className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Go back"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* ---------- left column ---------- */}
        <div className="space-y-4">
          {/* identity card */}
          <Card className="p-6">
            <div className="flex justify-end">
              <EditControls
                editing={identity.editing}
                onEdit={identity.start}
                onSave={identity.save}
                onCancel={identity.cancel}
              />
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div
                  className={cn(
                    "flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br text-3xl font-bold text-white ring-4 ring-slate-100 dark:ring-slate-800",
                    AVATAR_BG[displayName.charCodeAt(0) % AVATAR_BG.length]
                  )}
                >
                  {initials}
                </div>
                <span className="absolute bottom-1.5 right-1.5 h-5 w-5 rounded-full border-4 border-white bg-emerald-500 dark:border-slate-900" />
              </div>

              {identity.editing ? (
                <div className="mt-4 w-full space-y-2">
                  <input
                    value={identity.draft.name}
                    onChange={(e) => identity.setField("name", e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-sm font-bold text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    placeholder="Full name"
                  />
                  <input
                    value={identity.draft.role}
                    onChange={(e) => identity.setField("role", e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    placeholder="Role / title"
                  />
                </div>
              ) : (
                <>
                  <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                    {displayName}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    {identity.data.role}
                  </p>
                </>
              )}

              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                Member since{" "}
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {memberSince}
                </span>
              </p>

              <div className="mt-5 flex items-center gap-3">
                <a
                  href={`tel:${personal.data.phone.replace(/[^\d]/g, "")}`}
                  title={personal.data.phone}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white shadow transition hover:scale-110 hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                  aria-label="Call"
                >
                  <Phone className="h-4 w-4" />
                </a>
                <a
                  href={`mailto:${personal.data.email}`}
                  title={personal.data.email}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-sky-600 transition hover:scale-110 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-400 dark:hover:bg-sky-500/20"
                  aria-label="Email"
                >
                  <Mail className="h-4 w-4" />
                </a>
                <button
                  title="Message"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-50 text-violet-600 transition hover:scale-110 hover:bg-violet-100 dark:bg-violet-500/10 dark:text-violet-400 dark:hover:bg-violet-500/20"
                  aria-label="Message"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>

          {/* social media card */}
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Social Media</h3>
              <EditControls
                editing={social.editing}
                onEdit={social.start}
                onSave={social.save}
                onCancel={social.cancel}
              />
            </div>
            <div className="space-y-1">
              {socialMeta.map(({ key, icon: Icon, color, bg }) => (
                <div key={key} className="flex items-center gap-3 rounded-xl px-2 py-2">
                  <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", bg)}>
                    <Icon className={cn("h-4 w-4", color)} />
                  </span>
                  {social.editing ? (
                    <input
                      value={social.draft[key]}
                      onChange={(e) => social.setField(key, e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      placeholder={`https://www.${key}.com/...`}
                    />
                  ) : (
                    <a
                      href={social.data[key]}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate text-xs text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      {social.data[key].replace("https://", "")}
                    </a>
                  )}
                </div>
              ))}
            </div>
            {social.editing && (
              <div className="mt-4 flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  onClick={social.cancel}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  onClick={social.save}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  Save Changes
                </button>
              </div>
            )}
          </Card>
        </div>

        {/* ---------- right column ---------- */}
        <div className="space-y-4 lg:col-span-2">
          {/* about me */}
          <Card>
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">About Me</h3>
              <EditControls
                editing={aboutEditing}
                onEdit={() => {
                  setAboutDraft(about);
                  setAboutEditing(true);
                }}
                onSave={() => {
                  setAbout(aboutDraft);
                  setAboutEditing(false);
                }}
                onCancel={() => setAboutEditing(false)}
              />
            </div>
            <div className="px-6 py-5">
              {aboutEditing ? (
                <>
                  <textarea
                    value={aboutDraft}
                    onChange={(e) => setAboutDraft(e.target.value)}
                    rows={4}
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    placeholder="Write something about yourself…"
                  />
                  <div className="mt-3 flex justify-end gap-2.5">
                    <button
                      onClick={() => setAboutEditing(false)}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        setAbout(aboutDraft);
                        setAboutEditing(false);
                      }}
                      className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-slate-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                    >
                      Save Changes
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {about}
                </p>
              )}
            </div>
          </Card>

          {/* personal information */}
          <EditableSection
            title="Personal Information"
            columns={2}
            record={personal}
            fields={[
              { key: "fullName", label: "Full Name" },
              { key: "employeeId", label: "Employee ID" },
              { key: "gender", label: "Gender" },
              { key: "address", label: "Present Address" },
              { key: "dob", label: "Date of Birth" },
              { key: "shift", label: "Shift" },
              { key: "email", label: "Email" },
              { key: "phone", label: "Phone" },
            ]}
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <EditableSection
              title="Bank Information"
              record={bank}
              fields={[
                { key: "account", label: "Account Number" },
                { key: "bankName", label: "Bank Name" },
                { key: "branch", label: "Branch" },
                { key: "cycle", label: "Pay Cycle" },
              ]}
            />
            <EditableSection
              title="Education"
              record={education}
              fields={[
                { key: "university", label: "University" },
                { key: "department", label: "Department" },
                { key: "degree", label: "Degree" },
                { key: "year", label: "Year" },
              ]}
            />
          </div>

          {/* work summary strip */}
          <Card className="p-6">
            <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
              Work Summary
            </h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Department", value: emp.dept, color: DEPT_COLORS[emp.dept] },
                { label: "Status", value: emp.status },
                { label: "Attendance", value: emp.attendance + "%" },
                { label: "Performance", value: emp.performance.toFixed(1) + " / 5" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800/60"
                >
                  <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
                    {s.label}
                  </p>
                  <p
                    className="mt-1 text-sm font-bold text-slate-800 dark:text-white"
                    style={s.color ? { color: s.color } : undefined}
                  >
                    {s.value}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
