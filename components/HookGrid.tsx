"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, type Category, type Hook } from "@/lib/hooks";
import HookCard from "./HookCard";
import CategoryFilter from "./CategoryFilter";
import SearchBar from "./SearchBar";

type Filter = Category | "All";

export default function HookGrid({ hooks }: { hooks: Hook[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<Filter>("All");

  const counts = useMemo(() => {
    const result: Record<string, number> = { All: hooks.length };
    for (const category of CATEGORIES) result[category] = 0;
    for (const hook of hooks) {
      result[hook.category] = (result[hook.category] ?? 0) + 1;
    }
    return result;
  }, [hooks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hooks.filter((hook) => {
      const matchesCategory =
        activeCategory === "All" || hook.category === activeCategory;
      const matchesQuery =
        q === "" ||
        hook.name.toLowerCase().includes(q) ||
        hook.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [hooks, query, activeCategory]);

  const clearFilters = () => {
    setQuery("");
    setActiveCategory("All");
  };

  return (
    <div>
      <div className="mx-auto mb-4 max-w-xl">
        <SearchBar value={query} onChange={setQuery} />
      </div>

      <div className="mb-8">
        <CategoryFilter
          active={activeCategory}
          onSelect={setActiveCategory}
          counts={counts}
        />
      </div>

      <p className="mb-5 text-center text-sm text-slate-400 dark:text-slate-500">
        {filtered.length} {filtered.length === 1 ? "hook" : "hooks"}
      </p>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((hook) => (
            <HookCard key={hook.id} hook={hook} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <p className="text-lg font-medium text-slate-700 dark:text-slate-300">
            No hooks match your filters
          </p>
          <p className="text-sm text-slate-400 dark:text-slate-500">
            Try a different search term or category.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
