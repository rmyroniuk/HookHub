import { CATEGORIES, type Category } from "@/lib/hooks";

type Filter = Category | "All";

type Props = {
  active: Filter;
  onSelect: (category: Filter) => void;
  counts: Record<string, number>;
};

const CHIPS: Filter[] = ["All", ...CATEGORIES];

export default function CategoryFilter({ active, onSelect, counts }: Props) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {CHIPS.map((chip) => {
        const isActive = chip === active;
        return (
          <button
            key={chip}
            type="button"
            onClick={() => onSelect(chip)}
            aria-pressed={isActive}
            className={
              "rounded-full px-4 py-1.5 text-sm font-medium transition " +
              (isActive
                ? "bg-indigo-600 text-white shadow-sm dark:bg-indigo-500"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800")
            }
          >
            {chip}
            <span
              className={
                "ml-1.5 tabular-nums " +
                (isActive
                  ? "text-indigo-200"
                  : "text-slate-400 dark:text-slate-500")
              }
            >
              {counts[chip] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}
