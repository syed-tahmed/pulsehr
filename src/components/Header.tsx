import { Menu, Moon, Search, Sun, Bell } from "lucide-react";

interface Props {
  dark: boolean;
  onToggleDark: () => void;
  onOpenMenu: () => void;
  search: string;
  onSearch: (v: string) => void;
}

export default function Header({ dark, onToggleDark, onOpenMenu, search, onSearch }: Props) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/70 bg-slate-50/80 px-4 py-3.5 backdrop-blur-lg sm:px-6 dark:border-slate-800 dark:bg-slate-950/80">
      <button
        onClick={onOpenMenu}
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-200/60 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="relative hidden flex-1 max-w-md sm:block">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search employees…"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800">
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            6
          </span>
        </button>
        <button
          onClick={onToggleDark}
          className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
          aria-label="Toggle dark mode"
        >
          {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>
        <div className="ml-1 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow">
            JK
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold leading-tight text-slate-800 dark:text-slate-100">
              Jamila Khan
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">People Ops Lead</p>
          </div>
        </div>
      </div>
    </header>
  );
}
