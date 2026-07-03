import hooksData from "@/data/hooks.json";
import type { Hook } from "@/lib/hooks";
import HookGrid from "@/components/HookGrid";
import ThemeToggle from "@/components/ThemeToggle";

const hooks = hooksData as Hook[];

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20">
      <header className="relative py-12 text-center sm:py-16">
        <div className="absolute right-0 top-6 sm:top-8">
          <ThemeToggle />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          Hook<span className="text-indigo-600 dark:text-indigo-400">Hub</span>
        </h1>
        <p className="mt-3 text-lg text-slate-500 dark:text-slate-400">
          Browse open-source Claude Code hooks.
        </p>
      </header>

      <HookGrid hooks={hooks} />

      <footer className="mt-20 border-t border-slate-200 pt-8 text-center text-sm text-slate-400 dark:border-slate-800 dark:text-slate-500">
        <p>
          A gallery of community hooks · Learn more in the{" "}
          <a
            href="https://code.claude.com/docs/en/hooks"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-500 underline underline-offset-2 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Claude Code hooks docs
          </a>
          .
        </p>
      </footer>
    </main>
  );
}
