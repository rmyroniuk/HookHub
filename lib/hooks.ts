// Domain types + presentation helpers for hooks.
// NOTE: category color classes are stored as complete, static class strings so
// Tailwind's JIT compiler can see them. Do NOT build these dynamically
// (e.g. `bg-${color}-50`) or the styles will be purged from the build.

export const CATEGORIES = [
  "Security",
  "Formatting",
  "Testing",
  "Notifications",
  "Logging",
  "Git",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Hook = {
  id: string;
  name: string;
  category: Category;
  description: string;
  repoUrl: string;
};

/** Category pill styles — color-coded, one entry per category (light + dark). */
export const CATEGORY_STYLES: Record<Category, string> = {
  Security:
    "bg-red-50 text-red-700 ring-red-600/10 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/20",
  Formatting:
    "bg-sky-50 text-sky-700 ring-sky-600/10 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20",
  Testing:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  Notifications:
    "bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  Logging:
    "bg-violet-50 text-violet-700 ring-violet-600/10 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/20",
  Git: "bg-slate-100 text-slate-600 ring-slate-500/10 dark:bg-slate-400/10 dark:text-slate-300 dark:ring-slate-400/20",
};
