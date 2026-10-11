import { useState, useMemo } from "react";
import {
  ChevronLeft,
  Calendar,
  User,
  Star,
  MoreVertical,
  Bold,
  Italic,
  Underline,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Image as ImageIcon,
  PenLine,
  Trash2,
  CalendarDays,
  FileText,
} from "lucide-react";
import { cn } from "../utils/cn";
import {
  INITIAL_NOTICES,
  type Notice,
  type NoticeCategory,
  type NoticePriority,
} from "../data/noticeData";

// Pentagon / tag icon from the reference mockup
function TagIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m14 2-8.5 8.5a2.12 2.12 0 0 0 0 3l8.5 8.5 8-8V2Z" />
      <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

const CATEGORY_COLORS: Record<NoticeCategory, { dot: string; badge: string }> = {
  Personal: {
    dot: "bg-blue-600",
    badge: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  Work: {
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  },
  Social: {
    dot: "bg-cyan-500",
    badge: "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400",
  },
  Important: {
    dot: "bg-rose-500",
    badge: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
  },
};

export default function NoticePage() {
  const [notices, setNotices] = useState<Notice[]>(INITIAL_NOTICES);
  const [activeTab, setActiveTab] = useState<"all" | "favourites">("all");
  const [selectedCategory, setSelectedCategory] = useState<NoticeCategory | "All">("All");

  // Edit / Composer state
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);

  // New Notice form state
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newPriority, setNewPriority] = useState<NoticePriority>("Regular");
  const [newCategory, setNewCategory] = useState<NoticeCategory>("Work");

  // Rich toolbar toggles (visual simulation)
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [alignment, setAlignment] = useState<"left" | "center" | "right">("left");

  // Action menu tracking
  const [menuFor, setMenuFor] = useState<string | null>(null);

  // Filtered list
  const filteredNotices = useMemo(() => {
    return notices.filter((n) => {
      if (activeTab === "favourites" && !n.isFavourite) return false;
      if (selectedCategory !== "All" && n.category !== selectedCategory) return false;
      return true;
    });
  }, [notices, activeTab, selectedCategory]);

  function handleCreateNotice() {
    if (!newTitle.trim() || !newContent.trim()) return;
    const now = new Date();
    const formattedDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
    const newNotice: Notice = {
      id: `not-${Date.now()}`,
      title: newTitle.trim(),
      author: "Masum Khan",
      date: formattedDate,
      content: newContent.trim(),
      category: newCategory,
      priority: newPriority,
      isFavourite: false,
    };
    setNotices([newNotice, ...notices]);
    setNewTitle("");
    setNewContent("");
  }

  function handleToggleFavourite(id: string) {
    setNotices((list) =>
      list.map((n) => (n.id === id ? { ...n, isFavourite: !n.isFavourite } : n))
    );
    setMenuFor(null);
  }

  function handleDeleteNotice(id: string) {
    setNotices((list) => list.filter((n) => n.id !== id));
    setMenuFor(null);
  }

  function handleSaveEdit(updated: Notice) {
    setNotices((list) => list.map((n) => (n.id === updated.id ? updated : n)));
    setEditingNoticeId(null);
  }

  const editingNotice = notices.find((n) => n.id === editingNoticeId);

  // ---------------- Render Edit Notice View ----------------
  if (editingNotice) {
    return (
      <EditNoticeView
        notice={editingNotice}
        onBack={() => setEditingNoticeId(null)}
        onSave={handleSaveEdit}
      />
    );
  }

  // ---------------- Render Notice Board View ----------------
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Notice</h1>
      </div>

      {/* Top Composer Card */}
      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Title"
          className="w-full rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 placeholder-slate-400 outline-none transition focus:bg-white focus:ring-2 focus:ring-emerald-400/20 dark:bg-slate-800 dark:text-slate-100"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="priority"
                checked={newPriority === "Regular"}
                onChange={() => setNewPriority("Regular")}
                className="h-4 w-4 accent-emerald-600"
              />
              Regular
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="priority"
                checked={newPriority === "Urgent"}
                onChange={() => setNewPriority("Urgent")}
                className="h-4 w-4 accent-rose-600"
              />
              Urgent
            </label>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Category:</span>
            {(["Personal", "Work", "Social", "Important"] as NoticeCategory[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewCategory(c)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                  newCategory === c
                    ? CATEGORY_COLORS[c].badge + " ring-1"
                    : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Rich Text Editor Box */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-800/50">
            <button
              onClick={() => setIsBold(!isBold)}
              className={cn("rounded-lg p-2 transition", isBold ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Bold"
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsItalic(!isItalic)}
              className={cn("rounded-lg p-2 transition", isItalic ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Italic"
            >
              <Italic className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsUnderline(!isUnderline)}
              className={cn("rounded-lg p-2 transition", isUnderline ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Underline"
            >
              <Underline className="h-4 w-4" />
            </button>
            <button
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Heading size"
            >
              <Type className="h-4 w-4" />
            </button>

            <span className="mx-1 h-4 w-[1px] bg-slate-300 dark:bg-slate-700" />

            <button
              onClick={() => setAlignment("left")}
              className={cn("rounded-lg p-2 transition", alignment === "left" ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Align Left"
            >
              <AlignLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setAlignment("center")}
              className={cn("rounded-lg p-2 transition", alignment === "center" ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Align Center"
            >
              <AlignCenter className="h-4 w-4" />
            </button>
            <button
              onClick={() => setAlignment("right")}
              className={cn("rounded-lg p-2 transition", alignment === "right" ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Align Right"
            >
              <AlignRight className="h-4 w-4" />
            </button>

            <span className="mx-1 h-4 w-[1px] bg-slate-300 dark:bg-slate-700" />

            <button
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Insert Image"
            >
              <ImageIcon className="h-4 w-4" />
            </button>
          </div>

          <textarea
            rows={4}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Type text here..."
            style={{ textAlign: alignment }}
            className={cn(
              "w-full resize-none bg-white p-4 text-sm text-slate-800 placeholder-slate-400 outline-none dark:bg-slate-900 dark:text-slate-100",
              isBold && "font-bold",
              isItalic && "italic",
              isUnderline && "underline"
            )}
          />
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            onClick={handleCreateNotice}
            disabled={!newTitle.trim() || !newContent.trim()}
            className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition enabled:hover:bg-slate-700 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:enabled:hover:bg-emerald-400"
          >
            Submit
          </button>
          <button
            onClick={() => {
              setNewTitle("");
              setNewContent("");
            }}
            className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Categories & Filter Header */}
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setActiveTab("all")}
            className={cn(
              "flex items-center gap-2 text-sm font-bold transition",
              activeTab === "all"
                ? "text-slate-900 dark:text-white"
                : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            )}
          >
            <CalendarDays className="h-4.5 w-4.5 text-emerald-500" />
            All Notice
          </button>
          <button
            onClick={() => setActiveTab("favourites")}
            className={cn(
              "flex items-center gap-2 text-sm font-bold transition",
              activeTab === "favourites"
                ? "text-slate-900 dark:text-white"
                : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            )}
          >
            <Star className={cn("h-4.5 w-4.5", activeTab === "favourites" ? "fill-amber-400 text-amber-400" : "text-slate-400")} />
            Favourites
          </button>
        </div>

        {/* Legend Dots */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
          {(["Personal", "Work", "Social", "Important"] as NoticeCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(selectedCategory === cat ? "All" : cat)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2 py-1 transition hover:bg-slate-100 dark:hover:bg-slate-800",
                selectedCategory === cat && "ring-1 ring-slate-300 dark:ring-slate-700"
              )}
            >
              <span className={cn("h-2.5 w-2.5 rounded-full", CATEGORY_COLORS[cat].dot)} />
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notice Cards List */}
      <div className="space-y-4">
        {filteredNotices.map((n) => (
          <div
            key={n.id}
            className="animate-fade-up relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <TagIcon className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {n.title}
                    </h3>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        CATEGORY_COLORS[n.category].badge
                      )}
                    >
                      {n.category}
                    </span>
                    {n.priority === "Urgent" && (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
                        Urgent
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-center gap-4 text-xs text-slate-400 dark:text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      {n.author}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {n.date}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 dots action menu */}
              <div className="relative">
                <button
                  onClick={() => setMenuFor(menuFor === n.id ? null : n.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Actions"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
                {menuFor === n.id && (
                  <div className="absolute right-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                    <button
                      onClick={() => {
                        setEditingNoticeId(n.id);
                        setMenuFor(null);
                      }}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
                    >
                      <PenLine className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleToggleFavourite(n.id)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/60"
                    >
                      <Star className={cn("h-3.5 w-3.5", n.isFavourite ? "fill-amber-400 text-amber-400" : "")} />
                      {n.isFavourite ? "Unfavourite" : "Favourite"}
                    </button>
                    <button
                      onClick={() => handleDeleteNotice(n.id)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {n.content}
            </p>
          </div>
        ))}

        {filteredNotices.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center text-sm text-slate-400 dark:border-slate-700">
            <FileText className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
            No notices found in this filter.
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Dedicated Edit Notice View ---------------- */

function EditNoticeView({
  notice,
  onBack,
  onSave,
}: {
  notice: Notice;
  onBack: () => void;
  onSave: (updated: Notice) => void;
}) {
  const [title, setTitle] = useState(notice.title);
  const [content, setContent] = useState(notice.content);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [alignment, setAlignment] = useState<"left" | "center" | "right">("left");

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-lg font-bold text-slate-900 transition hover:text-slate-600 dark:text-white dark:hover:text-slate-300"
      >
        <ChevronLeft className="h-5 w-5" />
        Back
      </button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Notice</h1>
        <div className="mt-2 flex items-center gap-5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" />
            {notice.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {notice.date}
          </span>
        </div>
      </div>

      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Notice Title"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />

        {/* Rich Text Editor Box */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-800/50">
            <button
              onClick={() => setIsBold(!isBold)}
              className={cn("rounded-lg p-2 transition", isBold ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Bold"
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsItalic(!isItalic)}
              className={cn("rounded-lg p-2 transition", isItalic ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Italic"
            >
              <Italic className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsUnderline(!isUnderline)}
              className={cn("rounded-lg p-2 transition", isUnderline ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Underline"
            >
              <Underline className="h-4 w-4" />
            </button>
            <button
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Heading size"
            >
              <Type className="h-4 w-4" />
            </button>

            <span className="mx-1 h-4 w-[1px] bg-slate-300 dark:bg-slate-700" />

            <button
              onClick={() => setAlignment("left")}
              className={cn("rounded-lg p-2 transition", alignment === "left" ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Align Left"
            >
              <AlignLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setAlignment("center")}
              className={cn("rounded-lg p-2 transition", alignment === "center" ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Align Center"
            >
              <AlignCenter className="h-4 w-4" />
            </button>
            <button
              onClick={() => setAlignment("right")}
              className={cn("rounded-lg p-2 transition", alignment === "right" ? "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800")}
              title="Align Right"
            >
              <AlignRight className="h-4 w-4" />
            </button>

            <span className="mx-1 h-4 w-[1px] bg-slate-300 dark:bg-slate-700" />

            <button
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Insert Image"
            >
              <ImageIcon className="h-4 w-4" />
            </button>
          </div>

          <textarea
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ textAlign: alignment }}
            className={cn(
              "w-full resize-none bg-white p-4 text-sm leading-relaxed text-slate-800 placeholder-slate-400 outline-none dark:bg-slate-900 dark:text-slate-100",
              isBold && "font-bold",
              isItalic && "italic",
              isUnderline && "underline"
            )}
          />
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            onClick={() => onSave({ ...notice, title, content })}
            disabled={!title.trim() || !content.trim()}
            className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition enabled:hover:bg-slate-700 disabled:opacity-40 dark:bg-emerald-500 dark:text-slate-950 dark:enabled:hover:bg-emerald-400"
          >
            Save
          </button>
          <button
            onClick={onBack}
            className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
