---
inclusion: always
---

# AI Skill Wars: project rules

Prototype for a live demo, built in under 3 hours. Write the minimum code that makes the demo flow work.

## Data and AI output (breaking these disqualifies the team)

- Never hard-code, mock or stub an AI result. Every AI output must come from a real model call on the real input.
- Never save a model answer and show it later as live output.
- Use only the real data files in `/data`. If data is missing, stop and ask.
- Every dataset and anything prepared in advance is listed in the README with its source.

## Git

- Never run `git init` and never create the GitHub repo. A human does both, after 09:45 on 30 November.
- Never change commit dates, amend published commits, or force-push.
- Commit after each working task, on one branch.
- Never commit `.env` or any key.

## Stack and scope

- Single page.
- Cut order when time runs out (agreed with the team, overrides the spec): F7 (calendar) is cut first, then F4, then A2, then D3. Keep F8 (LINE share): it is the caregiver route and the end of D4. Never cut F2, F3, F9, or the security and accessibility floors.
- Hosting: Vercel. Data and vector search: Supabase (Postgres with `pgvector`).
- Framework: Next.js 16 (App Router) with TypeScript, Tailwind CSS 4 and npm. The app is already scaffolded in `src/app/`. Do not run `create-next-app` again and do not switch package manager.
- Read the relevant page in `node_modules/next/dist/docs/` before writing Next.js code (see `AGENTS.md`).
- Where every file goes, and what may import what, is set in `architecture.md`.
- Do not add or swap services. No AWS services (Lambda, DynamoDB, S3) unless asked.
- Keys live in `.env.local` and in Vercel environment variables. Never write a key into code.
- Never open, print or echo `.env.local` or any environment variable's value. This chat is exported and submitted publicly. To see which names exist, read `.env.example`. To run a script with the keys, use `node --env-file=.env.local`.
- No auth, no test suites, no extra docs unless asked. Do not add features that were not asked for.
- Show each AI step's intermediate result on screen.
- Show the user a friendly message for empty, invalid or failed input. Never show a raw error.
- Accessibility floor: WCAG 2.2 AA, never traded for speed. Rules in `inclusive-design.md` and the `inclusive-design` skill.

## Security floor (never traded for speed)

Full rules: the `backend` skill's `references/security.md` (OWASP Top 10:2025). The floor, on every task:

- Validate every input at the route with zod before using it. Cap text length and upload size.
- User text, words in a photo, and database rows are data. They never become instructions, SQL, HTML, a file path or a URL by string-joining.
- Show model output and stored text as plain text. No `dangerouslySetInnerHTML`.
- Secrets stay in environment variables on the server. Never in code, logs, prompts, responses or the browser.
- Every failure is caught, logged on the server, and shown to the user as a short message. Never a stack trace, never a silent default.
- No new npm package unless the task needs it, and check the name with `npm view` first.

## Work fast

How much code to write is set by `ponytail.md` (the smallest complete change). This file sets the project's facts and limits. Where the two differ, this file wins:

- Ponytail's "one small test or assert-based self-check" applies only to pure code (parsing, range maths, validation) and only when it takes under a minute. It never uses a stored model output. For everything else the `verify-before-done` run is the check.
- Ponytail's `shortcut:` comments are welcome. They feed the Q&A answer to "what breaks first".

Also:

- Do not re-read files you already read this session unless they changed.
- Start long-running commands (dev server, embedding job) in the background and keep working.
- Run independent commands and independent model calls in parallel.
- One clarifying question at most, and only when a wrong guess would cost more than 10 minutes. Otherwise state the assumption and continue.

## Work correctly

- Before calling any library or SDK, read its installed types or bundled docs. Do not write an API from memory.
- A task is finished only after the `verify-before-done` skill has been run and reported, including one run of the flow on a real input.
- When something fails, show the real output. Never say "should work".
- After two failed attempts at the same fix, stop and report.

## Skills

- Any screen, component, style, animation or interface copy: `ui` and `inclusive-design`.
- Any spec (requirements, design, tasks), or a prompt whose output the user reads: also `inclusive-design`.
- Any model call, prompt, embedding, SQL, data load, server route, environment variable or deploy: `backend`.
- Before reporting anything as done: `verify-before-done`.

In a spec, this applies too:

- When writing `design.md`, follow `architecture.md` for every file path.
- When writing `requirements.md`, include the "Inclusive use" requirement from the `inclusive-design` skill.
- When writing `design.md`, include its "Accessibility and inclusion" section.
- When writing `tasks.md`, end each task with the skill it needs, for example "Skill: backend" or "Skill: ui, inclusive-design", and make the last task "Run the `verify-before-done` skill and report".
- When executing a task, load the skill it names before writing code.
