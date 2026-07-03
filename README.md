# HookHub

A clean, browsable gallery of open-source **Claude Code hooks**, each linking back to its GitHub source.

MVP: a responsive grid of hooks with category filtering and live text search. Built with Next.js (App Router), TypeScript, and Tailwind CSS. Fully static — hook data lives in `data/hooks.json`.

## Develop

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Build & run

```bash
npm run build
npm run start
```

## Adding a hook

Append an entry to `data/hooks.json`:

```json
{
  "id": "my-hook",
  "name": "my-hook",
  "category": "Security",
  "description": "What it does, in a sentence or two.",
  "repoUrl": "https://github.com/owner/repo"
}
```

Valid categories: `Security`, `Formatting`, `Testing`, `Notifications`, `Logging`, `Git`.

See [`spec/claude.md`](spec/claude.md) for the full specification.
