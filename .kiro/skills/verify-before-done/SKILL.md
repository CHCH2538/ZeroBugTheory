---
name: verify-before-done
description: A short verification pass to run before reporting any task as finished. Builds and type-checks, runs the real flow on two different inputs, tries a bad input, scans for mocked or hard-coded AI output and leaked keys, and checks the screen at two widths. Use after finishing a task, before a commit, before a deploy, and whenever asked whether something works.
---

# Verify before done

Budget: 2 to 3 minutes. No test suites, no coverage. Run the steps; do not reason about whether they would pass.

## 1. It builds

This project (Next.js):
```bash
npm run build
```
The build type-checks too. Do not run `npx tsc --noEmit` on its own before a build: Next.js generates some global types during the build, and `tsc` reports false errors without them.

Python:
```bash
ruff check .
python -m compileall -q .
```

Use whichever applies. Run lint only if the project already has it configured. A failure here stops the pass: fix it first.

## 2. The real flow runs

1. Start the app (dev server in the background).
2. Send real input A. Every AI step returns and the result shows.
3. Send a different real input B. The result differs in a way that follows from the input.
4. Send a bad input (empty, or a file that is not an image). The user sees a friendly message, not a stack trace.

## 3. Integrity scan

```bash
grep -rniE "mock|fixture|dummy|sample(Response|Output|Result)|lorem|hard-?cod|fake" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.py" . | grep -v node_modules | head -20
grep -rnE "sk-[A-Za-z0-9]|sb_secret_|eyJhbGci" --exclude-dir=node_modules --exclude-dir=.git --exclude=".env*" . | head
```

- Any hit that produces or replaces an AI result must be removed, not explained.
- Any key in source code must move to an environment variable.
- No secret is read in browser code or carries a public prefix.

Security scan (each line should print nothing):

```bash
grep -rnE "dangerouslySetInnerHTML|\beval\(|new Function\(|child_process|Access-Control-Allow-Origin" src | head
grep -rnE "NEXT_PUBLIC_[A-Z_]*(KEY|SECRET|TOKEN)" src .env.example | head
grep -rnE "process\.env\." src --include="*.ts" --include="*.tsx" | grep -v "src/lib/env.ts" | head
grep -rLE "server-only" src/lib/ai src/lib/db src/lib/pipeline 2>/dev/null | head
```

- The third line lists any file other than `src/lib/env.ts` that reads `process.env`.
- The fourth lists server files that are missing `import "server-only"`.
- The route handler validates its body with zod before any other work, and every `await` in it is inside `try`/`catch`.
- Before the final deploy: `npm audit --omit=dev` shows no high or critical finding.

## 4. The screen

Open the page at 1280px and at 375px. Text does not overflow, the step rows are readable, focus is visible.

## 5. Accessibility

Run the automated block in `.kiro/skills/inclusive-design/references/testing.md` (contrast script, `npx eslint src`, the greps). Then the keyboard, screen reader and zoom passes if a browser tool or a person is available; otherwise write "not run" with the reason.

## 6. Report

Use exactly this shape, with real results:

```
Build:      pass | fail
Flow A:     pass | fail
Flow B:     pass | fail (differs from A: yes | no)
Bad input:  pass | fail
Integrity:  clean | <hits>
Security:   clean | <hits>
Screen:     pass | fail
A11y auto:  pass | fail (<which check>)
A11y keys:  pass | fail | not run (<why>)
A11y SR:    pass | fail | not run (<why>)
A11y zoom:  pass | fail | not run (<why>)
```

For every fail, paste the failing output. Do not write "should work".

## Rules

- Never report a step as passed without running it in this session.
- If a step could not be run, write "not run" and say why.
- If the same failure survives two fix attempts, stop. Report it and propose the smallest cut that keeps three linked AI steps.
