# ZeroBugTheory
Bangkok Flow: a single-page Thai chat app. A resident describes a government-service problem in one sentence (typed or spoken). The app picks the service, asks at most two sorting questions, and returns a checklist with sources, the nearest offices, and link buttons for navigation, calendar and LINE sharing. It is built for older users, screen reader and keyboard users, and caregivers (WCAG 2.2 AA floor).

## Status
- Done: scaffold, design tokens, minimal Thai page deployed to Vercel, specs (`.kiro/specs/bangkok-flow-mvp/`), prepared service catalog.
- Not built yet: the AI pipeline, `POST /api/pipeline`, catalog loading into Supabase, the chat UI.
- This section is updated as tasks finish.

## How it works

> Fill in on the day: the AI pipeline, step by step, and what each step passes to the next.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Copy `.env.example` to `.env.local` and fill in the values first. The app is then at `http://localhost:3000`.

## Stack

- **App:** Next.js 16 (App Router, TypeScript), Tailwind CSS 4
- **Data:** Supabase (Postgres with pgvector)
- **Model:** Anthropic API for vision, Thai text and generation
- **Hosting:** Vercel

## Security

- Security headers, including a Content-Security-Policy, are set in `next.config.ts`.
- All input is validated on the server before use. Keys stay on the server.
- The server route is rate limited to 120 requests a minute per IP on Vercel.
- The rules the build follows are in `.kiro/skills/backend/references/security.md`, organised by the OWASP Top 10:2025.

## How Kiro was used

> Fill in on the day: which parts Kiro built, with the AI pipeline first. The exported Kiro log is in `kiro-log/`.

## Prepared before the event

Declared here as the rules require. None of it contains AI logic or AI output.

- **Scaffold:** the unmodified `create-next-app` project, plus font loading and CSS imports in `src/app/layout.tsx` and `src/app/globals.css`, and a placeholder `src/app/page.tsx`.
- **Libraries installed:** `@supabase/supabase-js`, `@anthropic-ai/sdk`, `zod`, `server-only`. No code calls them yet.
- **Design:** `design/tokens.css`, `design/motion.css`, `design/DESIGN.md`. Token values adapted from the "Quantum Systems" template by Meng To.
- **Agent guidance:** the Kiro skills and steering files under `.kiro/`, including the `inclusive-design` skill (WCAG 2.2 AA floor, universal and inclusive design) and its token contrast check. Sources and licences are listed in `.kiro/CREDITS.md`.
- **Lint:** `eslint.config.mjs` turns on the full recommended rule set of `eslint-plugin-jsx-a11y` (already installed with `eslint-config-next`).
- **Config:** `.gitignore`, `.env.example`, `.vscode/settings.json`, and the security headers in `next.config.ts`.
- **Hosting setup:** the Vercel project was created and linked, one environment variable was added, and the rate-limit rule was staged. Nothing was deployed before the event.

## Data sources

> Fill in on the day: each dataset, its source URL, and the date it was downloaded. Say the same in the pitch.
