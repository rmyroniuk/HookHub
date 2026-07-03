# HookHub — MVP Specification

> **Status:** Draft v0.1 · **Date:** 2026-07-02
> **One-liner:** A clean, browsable gallery of open-source Claude Code hooks, each linking back to its GitHub source.

---

## 1. Overview & Vision

**HookHub** is a website where cool, open-source **Claude Code Hooks** are displayed and browsed in one place.

Hooks are one of the most powerful ways to customize Claude Code, but today they're scattered across dozens of GitHub repos, "awesome" lists, and blog posts. There's no purpose-built, filterable gallery for *discovering* them. HookHub fills that gap: a single, fast, visual index of hooks worth using.

The MVP is intentionally small — **a grid of hooks you can filter and search** — with room to grow into submissions, automated ingestion, and richer metadata later.

**Vision:** become the default "where do I find good Claude Code hooks?" destination for the Claude Code community.

---

## 2. Goals & Non-Goals

### Goals (MVP)
- Display a curated set of hooks as a **responsive card grid**.
- Let users **filter by category** and **search by text** (name + description).
- Every hook links out to its **GitHub source repo**.
- Ship a **static, zero-backend** site that's trivial to host and instant to load.

### Non-Goals (explicitly out of scope for MVP)
- ❌ User accounts / auth.
- ❌ Hook submission flow / forms (new hooks are added by editing the data file).
- ❌ Backend, database, or server-side APIs.
- ❌ Automated GitHub crawling / live star counts.
- ❌ Per-hook detail pages.
- ❌ Installing or copying hook config from the site.

These are captured in the **Roadmap (§11)** — deferred, not forgotten.

---

## 3. Target Users

| User | Need HookHub serves |
|---|---|
| **Claude Code user** browsing for ideas | "Show me useful hooks I can grab, sorted by what they do." |
| **Developer with a specific problem** ("I want auto-formatting") | Filter to a category, scan cards, click through to the repo. |
| **Hook author** | Free exposure — their repo gets discovered and linked. |

Primary persona for the MVP is the **browsing Claude Code user**: they land on the page, scan the grid, filter/search, and click out to GitHub.

---

## 4. What Is a Claude Code Hook?

A **hook** is a user-defined shell command (or HTTP/MCP/LLM handler) that Claude Code runs automatically at a specific point in its lifecycle. Hooks provide **deterministic control** — they *guarantee* an action happens rather than relying on the model to remember to do it.

**Common lifecycle events** hooks bind to:
`PreToolUse` · `PostToolUse` · `UserPromptSubmit` · `Notification` · `Stop` · `SubagentStop` · `SessionStart` · `SessionEnd` · `PreCompact`

**Minimal example** (auto-format edited files, from `.claude/settings.json`):
```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write" }
        ]
      }
    ]
  }
}
```

Typical uses: **auto-formatting, blocking dangerous commands, notifications, logging/audit trails, git automation, running tests.** These map directly to HookHub's categories (§5).

> ⚠️ **Trust note:** hooks execute arbitrary shell commands with the user's privileges. HookHub is a *discovery* tool — users should review a hook's source before running it. The site links to the source repo precisely so this review is one click away.

**Official docs:** <https://code.claude.com/docs/en/hooks> · <https://code.claude.com/docs/en/hooks-guide>

---

## 5. Data Model

A hook is described by exactly the fields needed to display and link it. The MVP keeps this minimal.

```ts
// lib/hooks.ts

export type Category =
  | "Security"
  | "Formatting"
  | "Testing"
  | "Notifications"
  | "Logging"
  | "Git";

export type Hook = {
  id: string;          // stable kebab-case slug, e.g. "block-dangerous-commands"
  name: string;        // display name shown on the card
  category: Category;  // exactly one; drives the filter chips
  description: string; // 1–2 sentence summary of what the hook does
  repoUrl: string;     // link to the GitHub repo (or subpath) where the hook lives
};
```

### Field definitions
| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | ✅ | Unique slug; used as React key and for filtering. |
| `name` | string | ✅ | Human-friendly title. |
| `category` | `Category` | ✅ | Exactly one of the six enum values. |
| `description` | string | ✅ | Keep to 1–2 sentences; long text is clamped in the UI. |
| `repoUrl` | string | ✅ | Full GitHub URL; may point at a subpath if the hook lives inside a larger repo. |

### Categories (the six MVP filters)
`Security` · `Formatting` · `Testing` · `Notifications` · `Logging` · `Git`

These six cleanly cover the entire seed dataset (§12). **Constraint:** every hook's `category` must be one of these values.

### Future enrichment fields (NOT in MVP)
Documented here so the schema can grow without churn — intentionally excluded to honor "display only":
`author` · `event` (lifecycle trigger) · `language` (bash/python/ts/ps1) · `stars` · `sourcePath` (deep link within repo).

---

## 6. Features

### 6.1 Hook grid (core)
A responsive grid of hook cards rendered from the curated dataset.
- **Acceptance:** all seeded hooks render as cards; grid reflows 1→4 columns across breakpoints.

### 6.2 Category filter
A row of chips: `All` (default) plus one chip per category. Single-select.
- **Acceptance:** selecting a chip shows only that category's hooks; `All` restores the full set; the active chip is visually distinct.

### 6.3 Text search
A search input that filters cards live by matching `name` + `description` (case-insensitive substring).
- **Acceptance:** typing narrows the grid in real time; clearing restores results.

### 6.4 Combined filtering (AND semantics)
Category chip and search box combine with **AND** — e.g. "Security" + "secrets" shows only Security hooks whose name/description contains "secrets".
- **Acceptance:** both controls apply together; when nothing matches, a **no-results state** appears with a "Clear filters" action.

### 6.5 Outbound links
Each card links to its `repoUrl`, opening in a new tab (`target="_blank" rel="noopener noreferrer"`).
- **Acceptance:** clicking "View on GitHub" opens the correct repo.

---

## 7. Architecture & Tech Stack

- **Framework:** Next.js (App Router) + **TypeScript**.
- **Styling:** Tailwind CSS — fits the clean-minimal-light aesthetic and speeds up card styling.
- **Data:** a curated **`data/hooks.json`**, imported at build time. **No backend, no database, no runtime fetching.**
- **Rendering:** **Statically generated (SSG)**. `app/page.tsx` is a server component that reads the hooks and passes them to a client `<HookGrid>` that holds filter + search state (`useState` / `useMemo`) and filters the in-memory array. For a curated list this is instant.
- **Hosting:** deployable to Vercel or any static host (GitHub Pages via static export). Fittingly, all the content it indexes is GitHub-hosted.

**Why this stack:** the dataset is small and curated, so client-side filtering is trivially fast and there's no need for a server. Next.js gives a clean component structure and an obvious growth path (detail routes, API ingestion, SEO) when the MVP graduates.

**Data flow:**
```
data/hooks.json  ──(build-time import)──►  app/page.tsx (server)
                                                │  passes hooks[] as props
                                                ▼
                                        <HookGrid> (client)
                                     category + search state
                                                │  filtered hooks[]
                                                ▼
                                        <HookCard> × N
```

---

## 8. UI / UX

**Aesthetic:** clean, minimal, light. Generous whitespace, a light page background, white cards, restrained accent color.

### Layout (top → bottom)
1. **Header** — "HookHub" wordmark + tagline *"Browse open-source Claude Code hooks."* on white.
2. **Controls** — centered **search input**; beneath it, a wrapping row of **category chips** (`All` active by default).
3. **Grid** — responsive card grid:
   - 1 column (mobile) → 2 (`sm`) → 3 (`lg`) → 4 (`xl`).
4. **Footer** — short credit line + link to the source repos / official hooks docs.

### Card anatomy
```
┌──────────────────────────────┐
│ [ Security ]                  │  ← color-coded category pill
│                               │
│ block-dangerous-commands      │  ← hook name (bold)
│                               │
│ Blocks harmful shell commands │  ← description, clamped ~3 lines
│ (rm -rf ~, fork bombs …)      │
│                               │
│ View on GitHub →              │  ← link to repoUrl
└──────────────────────────────┘
```
- Subtle border + soft shadow; shadow lifts on hover.
- Category pill is color-coded per category for quick visual scanning.

### States
- **No results:** friendly message ("No hooks match your filters") + **Clear filters** button.
- **Empty search + All:** show everything (default).

### Design tokens (starting point)
| Token | Value |
|---|---|
| Page background | `#fafafa` |
| Card background | `#ffffff` |
| Text | dark slate (`#1e293b`) |
| Accent (links / active chip) | one restrained brand color |
| Font | `Inter` / system UI stack |
| Card radius | `~12px` |

---

## 9. Data Sourcing & Seeding

- The MVP dataset is **hand-curated** and lives in **`data/hooks.json`**.
- **Adding a hook:** append an object with the five required fields (§5) to `hooks.json`; the grid picks it up on the next build. (No forms/UI for this in the MVP.)
- The initial dataset is **seeded from real, researched hooks** — 24 entries spanning all six categories (§12). Sources include curated collections like `karanb192/claude-code-hooks`, `disler/claude-code-hooks-mastery`, `decider/claude-hooks`, `FlorianBruniaux/claude-code-ultimate-guide`, and `tarekziade/claude-tools`.

---

## 10. Project Structure

```
HookHub/
├── app/
│   ├── layout.tsx          # root layout, font, metadata
│   ├── page.tsx            # loads hooks.json, renders <HookGrid>
│   └── globals.css         # Tailwind directives + base tokens
├── components/
│   ├── HookGrid.tsx        # client: holds category + search state
│   ├── HookCard.tsx        # one hook card
│   ├── CategoryFilter.tsx  # "All" + category chips
│   └── SearchBar.tsx       # text search input
├── data/
│   └── hooks.json          # curated seed data (24 hooks)
├── lib/
│   └── hooks.ts            # Hook & Category types + loader/helpers
├── public/                 # favicon, og image
├── tailwind.config.ts
├── package.json
├── tsconfig.json
└── SPEC.md                 # this document
```

---

## 11. Out of Scope / Roadmap

Deferred beyond the MVP, roughly in priority order:

1. **Richer metadata & facets** — surface `event`, `language`, `author`, and live `stars`; add them as extra filters.
2. **Per-hook detail pages** — a route per hook with the full config snippet, install instructions, and a copy button.
3. **Submission flow** — a form or PR-based intake so authors can add hooks without editing JSON by hand.
4. **Automated GitHub ingestion** — crawl the `claudecode-hooks` topic and "awesome" lists to auto-discover new hooks and refresh star counts.
5. **Trust signals** — author verification, "review before install" prompts, popularity/verified badges.
6. **Sorting** — by stars, recency, or name.

---

## 12. Appendix — Seed Dataset (24 hooks)

Ready to drop into `data/hooks.json`. Category distribution: Security ×5, Testing ×6, Notifications ×4, Git ×4, Logging ×3, Formatting ×2.

### Human-readable table
| # | Name | Category | Description | Repo |
|---|---|---|---|---|
| 1 | block-dangerous-commands | Security | Blocks harmful shell commands (`rm -rf ~`, fork bombs, `curl \| sh`) before they run. | karanb192/claude-code-hooks |
| 2 | protect-secrets | Security | Prevents reading, modifying, or exfiltrating sensitive files such as `.env` and key files. | karanb192/claude-code-hooks |
| 3 | format-code | Formatting | Auto-formats Python (ruff) and JS/TS/HTML/JSON/MD/YAML (prettier) after edits. | karanb192/claude-code-hooks |
| 4 | auto-stage | Git | Automatically `git add`s files after Claude modifies them. | karanb192/claude-code-hooks |
| 5 | notify-permission | Notifications | Sends Slack alerts when Claude needs input or hits a permission prompt. | karanb192/claude-code-hooks |
| 6 | event-logger | Logging | Logs all hook events so you can inspect their payload structures. | karanb192/claude-code-hooks |
| 7 | ruff-validator | Testing | Enforces Python linting (ruff) on file writes and blocks bad edits. | disler/claude-code-hooks-mastery |
| 8 | ty-validator | Testing | Runs type-checking validation on Python edits. | disler/claude-code-hooks-mastery |
| 9 | stop-tts-completion | Notifications | On response completion, generates a spoken summary via text-to-speech. | disler/claude-code-hooks-mastery |
| 10 | session-context-loader | Git | Loads dev context (git status, recent issues) at session start. | disler/claude-code-hooks-mastery |
| 11 | code-quality-validator | Testing | Enforces limits on function length, file length, line length, and nesting depth. | decider/claude-hooks |
| 12 | package-age-checker | Security | Blocks installing npm/yarn packages older than 180 days; suggests latest versions. | decider/claude-hooks |
| 13 | task-completion-notifier | Notifications | Alerts on task completion via Pushover, macOS, or Linux desktop notifications. | decider/claude-hooks |
| 14 | auto-format | Formatting | Auto-formats code after edits (Prettier, Black, etc.); has `.sh` and `.ps1` variants. | FlorianBruniaux/claude-code-ultimate-guide |
| 15 | typecheck-on-save | Testing | Runs TypeScript type validation whenever files change. | FlorianBruniaux/claude-code-ultimate-guide |
| 16 | test-on-change | Testing | Executes the relevant tests when related files are modified. | FlorianBruniaux/claude-code-ultimate-guide |
| 17 | pre-commit-secrets | Git | Git pre-commit hook that blocks credentials from entering version control. | FlorianBruniaux/claude-code-ultimate-guide |
| 18 | dangerous-actions-blocker | Security | Prevents destructive operations like `rm -rf /` and force pushes. | FlorianBruniaux/claude-code-ultimate-guide |
| 19 | session-logger | Logging | Logs operations to JSONL for monitoring and cost tracking. | FlorianBruniaux/claude-code-ultimate-guide |
| 20 | sound-alerts | Notifications | Contextual macOS sound alerts for different outcomes. | FlorianBruniaux/claude-code-ultimate-guide |
| 21 | prompt-injection-detector | Security | Detects prompt-injection attempts such as role overrides and jailbreak patterns. | FlorianBruniaux/claude-code-ultimate-guide |
| 22 | auto-checkpoint | Git | Automatically checkpoints/saves work at regular intervals. | FlorianBruniaux/claude-code-ultimate-guide |
| 23 | trace-compactor | Logging | Detects Python tracebacks in output and replaces them with compact summaries to save tokens. | tarekziade/claude-tools |
| 24 | pre-commit-evaluator | Testing | An "LLM-as-a-Judge" gate that reviews changes before a commit. | FlorianBruniaux/claude-code-ultimate-guide |

### `data/hooks.json` (seed)
```json
[
  { "id": "block-dangerous-commands", "name": "block-dangerous-commands", "category": "Security", "description": "Blocks harmful shell commands (rm -rf ~, fork bombs, curl | sh) before they run.", "repoUrl": "https://github.com/karanb192/claude-code-hooks" },
  { "id": "protect-secrets", "name": "protect-secrets", "category": "Security", "description": "Prevents reading, modifying, or exfiltrating sensitive files such as .env and key files.", "repoUrl": "https://github.com/karanb192/claude-code-hooks" },
  { "id": "format-code", "name": "format-code", "category": "Formatting", "description": "Auto-formats Python (ruff) and JS/TS/HTML/JSON/MD/YAML (prettier) after edits.", "repoUrl": "https://github.com/karanb192/claude-code-hooks" },
  { "id": "auto-stage", "name": "auto-stage", "category": "Git", "description": "Automatically git adds files after Claude modifies them.", "repoUrl": "https://github.com/karanb192/claude-code-hooks" },
  { "id": "notify-permission", "name": "notify-permission", "category": "Notifications", "description": "Sends Slack alerts when Claude needs input or hits a permission prompt.", "repoUrl": "https://github.com/karanb192/claude-code-hooks" },
  { "id": "event-logger", "name": "event-logger", "category": "Logging", "description": "Logs all hook events so you can inspect their payload structures.", "repoUrl": "https://github.com/karanb192/claude-code-hooks" },
  { "id": "ruff-validator", "name": "ruff-validator", "category": "Testing", "description": "Enforces Python linting (ruff) on file writes and blocks bad edits.", "repoUrl": "https://github.com/disler/claude-code-hooks-mastery" },
  { "id": "ty-validator", "name": "ty-validator", "category": "Testing", "description": "Runs type-checking validation on Python edits.", "repoUrl": "https://github.com/disler/claude-code-hooks-mastery" },
  { "id": "stop-tts-completion", "name": "stop-tts-completion", "category": "Notifications", "description": "On response completion, generates a spoken summary via text-to-speech.", "repoUrl": "https://github.com/disler/claude-code-hooks-mastery" },
  { "id": "session-context-loader", "name": "session-context-loader", "category": "Git", "description": "Loads dev context (git status, recent issues) at session start.", "repoUrl": "https://github.com/disler/claude-code-hooks-mastery" },
  { "id": "code-quality-validator", "name": "code-quality-validator", "category": "Testing", "description": "Enforces limits on function length, file length, line length, and nesting depth.", "repoUrl": "https://github.com/decider/claude-hooks" },
  { "id": "package-age-checker", "name": "package-age-checker", "category": "Security", "description": "Blocks installing npm/yarn packages older than 180 days; suggests latest versions.", "repoUrl": "https://github.com/decider/claude-hooks" },
  { "id": "task-completion-notifier", "name": "task-completion-notifier", "category": "Notifications", "description": "Alerts on task completion via Pushover, macOS, or Linux desktop notifications.", "repoUrl": "https://github.com/decider/claude-hooks" },
  { "id": "auto-format", "name": "auto-format", "category": "Formatting", "description": "Auto-formats code after edits (Prettier, Black, etc.); has .sh and .ps1 variants.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "typecheck-on-save", "name": "typecheck-on-save", "category": "Testing", "description": "Runs TypeScript type validation whenever files change.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "test-on-change", "name": "test-on-change", "category": "Testing", "description": "Executes the relevant tests when related files are modified.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "pre-commit-secrets", "name": "pre-commit-secrets", "category": "Git", "description": "Git pre-commit hook that blocks credentials from entering version control.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "dangerous-actions-blocker", "name": "dangerous-actions-blocker", "category": "Security", "description": "Prevents destructive operations like rm -rf / and force pushes.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "session-logger", "name": "session-logger", "category": "Logging", "description": "Logs operations to JSONL for monitoring and cost tracking.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "sound-alerts", "name": "sound-alerts", "category": "Notifications", "description": "Contextual macOS sound alerts for different outcomes.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "prompt-injection-detector", "name": "prompt-injection-detector", "category": "Security", "description": "Detects prompt-injection attempts such as role overrides and jailbreak patterns.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "auto-checkpoint", "name": "auto-checkpoint", "category": "Git", "description": "Automatically checkpoints/saves work at regular intervals.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" },
  { "id": "trace-compactor", "name": "trace-compactor", "category": "Logging", "description": "Detects Python tracebacks in output and replaces them with compact summaries to save tokens.", "repoUrl": "https://github.com/tarekziade/claude-tools" },
  { "id": "pre-commit-evaluator", "name": "pre-commit-evaluator", "category": "Testing", "description": "An LLM-as-a-Judge gate that reviews changes before a commit.", "repoUrl": "https://github.com/FlorianBruniaux/claude-code-ultimate-guide" }
]
```

---

## 13. MVP Acceptance Criteria

When HookHub is built to this spec, it should pass:

1. `npm run dev` → `localhost:3000` renders a grid of all 24 seed hooks.
2. Clicking a category chip shows only that category's hooks; `All` restores everything.
3. Typing in search narrows cards live by name/description; combining with a chip **ANDs** them; an empty result shows the no-results state with a working "Clear filters" action.
4. Each card's **View on GitHub** opens the correct `repoUrl` in a new tab.
5. Layout is responsive (1 → 4 columns) and reads as a clean, minimal, light theme.

---

*End of spec — HookHub MVP v0.1.*
