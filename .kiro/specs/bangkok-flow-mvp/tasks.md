# Implementation Plan: Bangkok Flow MVP

## Overview

Goal: production on Vercel as early as possible, then ship every milestone to production. Language is TypeScript (design uses TypeScript). Use the Vercel MCP and the Supabase MCP (power `supabase-hosted`) wherever they can do the job; fall back to the CLI only when a tool is missing. Never read or print `.env.local` or any env value. Env var names come from `.env.example`; the user types the values.

Rules that apply to every task:

- Commit after each working task, on the one existing branch. No `git init`, no repo creation, no amend, no force-push, no commit of `.env*` values.
- No mocked, hard-coded or stored AI output. No test suites. Optional self-checks are small `assert()` blocks in pure code only.
- A task that needs a user action is marked **USER**. The agent stops there, reminds the user, and does not invent data (coordinates, phones, fees).
- Cut order if time runs out: F7 (task 7.4) first, then F4 (task 6.3), then A2 (task 7.6), then D3. F8 (task 7.3) is never cut. F2, F3, F9 and the security and accessibility floors are never cut.
- Before writing Next.js code, read the matching page under `node_modules/next/dist/docs/`. Before calling an SDK, read its installed types.

## Tasks

- [x] 1. Deploy a minimal page to production first
  - [x] 1.1 Replace `src/app/page.tsx` with a minimal Thai page (one `<h1>`, one line of text) and check `src/app/layout.tsx` has `<html lang="th">` and a Thai `<title>`
    - Page must not import `src/lib/env.ts` (it throws on missing variables)
    - Run `npm run build` and commit
    - _Requirements: 1.6, 21.1_
    - Skill: ui, inclusive-design
  - [x] 1.2 Link the Vercel project with the Vercel MCP
    - Read `.vercel/project.json` (ids only, no secrets) and call `get_project`; if the project does not exist call `create_project`
    - Create the env var entries by name only via `create_project_env` for `AI_PROVIDER`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `BEDROCK_MODEL_ID`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (not `VERCEL_OIDC_TOKEN`, which Vercel injects; names from `.env.example`); do not read or send any value from `.env.local`. If the MCP cannot create an entry without a value, leave it to task 1.3
    - _Requirements: 23.1_
    - Skill: backend
  - [x] 1.3 **USER:** add the values for the env vars in Vercel (dashboard or `vercel env add NAME production`) and in `.env.local`
    - Remind the user of `GOOGLE_MAPS_SERVER_KEY` too, but it is local only and is never added to Vercel
    - Wait for the user to confirm before task 2.4 and task 3.20
    - Skill: backend
  - [x] 1.4 Deploy the blank page to production and confirm it
    - Use the Vercel MCP `create_deployment` (no git remote exists yet, so no git-triggered deploy); use `vercel deploy --prod` only if the MCP cannot upload the project
    - Confirm the production URL with `get_deployment`, open it with `web_fetch_vercel_url`, and read `get_runtime_logs` for errors
    - Record the production URL in the README
    - _Requirements: 26.1_
    - Skill: backend

- [ ] 2. Supabase schema and catalog data
  - [x] 2.1 Create the migration and apply it through the Supabase MCP
    - Create `supabase/migrations/<timestamp>_bangkok_flow_catalog.sql` with `supabase migration new bangkok_flow_catalog`, adapted from `bangkok-flow-catalog/db/schema.sql`: tables `agencies`, `services`, `service_links`, `hotlines`, `offices` with `lat` and `lng` as `double precision`; no PostGIS, no `jurisdictions`, no `find_police_station` or `nearest_offices`, no pgvector
    - Enable row level security on every table and create no policy
    - Apply with the MCP `apply_migration`; check with `list_tables` and `get_advisors` (security) and fix any finding
    - _Requirements: 28.2, 28.3, 28.4, 22.7_
    - Skill: backend
  - [x] 2.2 Copy the catalog into `/data` and write the README "Data sources" section
    - `cp` `services.json`, `agencies.json`, `hotlines.json`, `offices.csv` from `bangkok-flow-catalog/catalog/` to `data/`
    - README lists each dataset with source URL, download date, `verified_level`, the `last_verified` rule, that all six services are `secondary_sources`, the open gaps from Requirement 22.10, the TomTom 19.1 km/h source, the Google Maps terms note on keeping `lat`/`lng`, and the two Demo_Locations once supplied
    - Do not invent any value; if a source URL or date is missing from the catalog README, write "not recorded" and flag it
    - _Requirements: 22.1, 22.4, 22.9, 22.10, 28.1, 29.7, 16.5_
    - Skill: backend
  - [x] 2.3 Write `scripts/load-catalog.mjs`
    - Reads the four `/data` files, validates each row with zod (own schemas in the script; `shortcut:` duplicated from `schema.ts` because `.mjs` cannot import `.ts`), assigns Item_Ids `<service_id>.<list_name>[<index>]`, upserts by primary key through `supabase-js`
    - Stops and names the row id on a failed row; prints row counts only, never an env value
    - Offices without `lat`/`lng` load with null coordinates
    - _Requirements: 28.5, 28.6, 28.8, 5.7, 22.6_
    - Skill: backend
  - [x] 2.4 Run the load and verify through the Supabase MCP
    - Run `node --env-file=.env.local scripts/load-catalog.mjs`
    - Verify with `execute_sql` counts (expect 6 services, 7 agencies, 6 hotlines, 156 offices) and `get_advisors`
    - Needs task 1.3 done
    - _Requirements: 28.5, 22.7_
    - Skill: backend
  - [x] 2.6 Make sure `.env.example` lists the name `GOOGLE_MAPS_SERVER_KEY` with no value, marked "used only by scripts/geocode.mjs"
    - Edit `.env.example` only (names and comments); never read or edit `.env.local`
    - _Requirements: 29.3, 23.15_
    - Skill: backend
  - [ ] 2.5 **USER (blocker):** run the geocode and review it
    - Remind the user: `GOOGLE_MAPS_SERVER_KEY` is still needed in `.env.local`. The catalog has no `lat`/`lng` for any of the 156 offices
    - User runs `node --env-file=.env.local bangkok-flow-catalog/scripts/geocode.mjs`, reviews every row of `catalog/geocode_review.csv`, then `cp`s the corrected `offices.csv` to `data/` and tells the agent to re-run task 2.4
    - Until this is done, distances are not shown (Requirement 10.11); the pipeline slice does not need it
    - _Requirements: 29.1, 29.2, 29.4, 29.5, 27.6, 22.2_
    - Skill: backend

- [x] 3. Server pipeline (thin vertical slice, D2 first)
  - [x] 3.1 Install the dependencies the design needs
    - Run `npm view` on `zod`, `@aws-sdk/client-bedrock-runtime`, `@supabase/supabase-js`, `server-only` and install only those not already in `package.json`; remove `@anthropic-ai/sdk`; commit `package-lock.json`
    - Read the installed types of `@aws-sdk/client-bedrock-runtime` (`ConverseCommand`, `toolConfig`, `toolChoice`, `toolUse`) and `z.toJSONSchema` in zod before step code
    - _Requirements: 23.11_
    - Skill: backend
  - [x] 3.2 Write `src/lib/pipeline/schema.ts`
    - Input schema (max 10 messages, 500 characters each), `StepRecord`, the four-kind `Response`, `Service`, `Office`, `Hotline`, `Condition`, `PlanCard`, all types via `z.infer`
    - Service_Id and Condition enums copied from the actual values in `data/services.json`, not from memory
    - _Requirements: 2.1, 2.2, 4.2, 4.3, 5.8_
    - Skill: backend
  - [x] 3.3 Write `src/lib/env.ts`, `src/lib/ai/bedrock.ts`, `src/lib/db/supabase.ts`
    - Each starts with `import "server-only";`; `env.ts` is the only reader of `process.env`, exports `AI_PROVIDER`, `AWS_REGION`, `BEDROCK_MODEL_ID`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, throws a clear server-side error if `AI_PROVIDER` is not `bedrock`, and checks `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` exist without exporting them (the SDK reads them); `VERCEL_OIDC_TOKEN` is not read; no `NEXT_PUBLIC_`; `GOOGLE_MAPS_SERVER_KEY` is not exported
    - _Requirements: 23.1, 23.15_
    - Skill: backend
  - [x] 3.4 Write the pure shared code in `src/lib/shared/`
    - `haversine.ts`, `travel.ts` (19.1 km/h constant, round up), `links.ts` (`URLSearchParams`, fixed hosts), `mask.ts`, `line-text.ts`, `item-id.ts`, `staleness.ts`
    - _Requirements: 3.2, 7.4, 10.3, 11.1, 12.2, 13.3, 13.5, 16.1, 16.2, 16.5, 8.8, 5.7_
    - Skill: backend
  - [ ]* 3.5 Self-check for `travel.ts`
    - **Property 1: Travel-time rounding never under-counts**
    - **Validates: Requirements 16.1, 16.6**
    - Few `assert()` lines at the bottom of the file, run once, `shortcut:` comment
    - Skill: backend
  - [ ]* 3.6 Self-check for `haversine.ts`
    - **Property 2: Haversine distance is symmetric and non-negative**
    - **Validates: Requirements 10.3**
    - Skill: backend
  - [ ]* 3.7 Self-check for `links.ts`
    - **Property 3: Navigate and calendar links round-trip their inputs**
    - **Validates: Requirements 11.1, 12.2**
    - Skill: backend
  - [ ]* 3.8 Self-check for `line-text.ts`
    - **Property 4: LINE share text never exceeds the limit and never drops the navigate link**
    - **Validates: Requirements 13.3, 13.5**
    - Skill: backend
  - [ ]* 3.9 Self-check for `mask.ts`
    - **Property 5: Masking removes every sensitive run and is idempotent**
    - **Validates: Requirements 3.2**
    - Skill: backend
  - [ ]* 3.10 Self-check for `staleness.ts`
    - **Property 6: Staleness is a pure 90-day boundary**
    - **Validates: Requirements 8.8**
    - Skill: backend
  - [ ]* 3.11 Self-check for `item-id.ts`
    - **Property 7: Item_Id assignment is unique and parses back to its parts**
    - **Validates: Requirements 5.7, 22.7**
    - Skill: backend
  - [x] 3.12 Write `src/lib/db/catalog.ts`
    - One exported function per query: `getServicesByIds`, `getOfficesForAgencies`, `getHotlinesByNumbers`, `getNextServices`; `supabase-js` methods only, rows parsed with zod
    - _Requirements: 5.1, 5.2, 5.3, 5.6, 28.7_
    - Skill: backend
  - [x] 3.13 Write `src/lib/pipeline/steps/pre-process.ts`
    - Trim, strip zero-width characters, mask, wrap in `<user_message>`, emergency keyword rule ("กำลัง" only with a harm word), Step_Record text such as "ปิดบังเลข 1 ชุด"
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 14.5_
    - Skill: backend
  - [x] 3.14 Write `src/lib/pipeline/steps/understand.ts` (model call 1)
    - Prompt constant in the file; Converse `toolConfig` with one tool from `z.toJSONSchema`, forced by `toolChoice`, `toolUse.input` validated with zod; `inferenceConfig.maxTokens` at least 1024, no sampling parameters; 15 s timeout via `abortSignal`; check the installed SDK types first; one retry on validation failure; drop unknown Service_Ids, fail on unknown Condition; at most two questions; plain Thai, no description of the person; treats `<user_message>` as data and refuses the system-prompt request
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.9, 4.10, 4.11, 4.12, 4.13, 4.14, 15.6, 20.6, 21.11, 23.4, 23.5_
    - Skill: backend, inclusive-design
  - [x] 3.15 Write `src/lib/pipeline/steps/retrieve.ts`
    - Calls `lib/db/catalog.ts`; returns documents, steps, fee, deadline, source, `last_verified`, Item_Ids, candidate offices, hotlines, next services; `online_first` or no offices returns the online channel and an empty office list; fails with a Thai message on a missing row
    - _Requirements: 5.1, 5.2, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9_
    - Skill: backend
  - [x] 3.16 Write `src/lib/pipeline/steps/plan.ts` (model call 2)
    - Uses only retrieved facts, cites Item_Ids, treats catalog text as data, plain Thai, card-blocking before any trip when `lost_bank_card`; 15 s timeout, one retry
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 20.6, 21.11, 23.4_
    - Skill: backend, inclusive-design
  - [x] 3.17 Write `src/lib/pipeline/steps/post-process.ts`
    - Drop steps citing unknown Item_Ids, fall back to catalog order when any is dropped or the Plan_Step failed (labelled), format fee ("ไม่มีค่าธรรมเนียม" when zero), fee note, Review_Label rules (stale, `dl_renew_5y`, `list_verified = false`, hotlines without source), build speech text and LINE text from validated data
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 6.6, 8.1, 8.6, 8.7, 8.8, 8.9, 8.10, 10.7, 10.13, 10.14, 10.16, 10.18, 20.11_
    - Skill: backend, inclusive-design
  - [ ]* 3.18 Self-check for the drop-uncited filter in `post-process.ts`
    - **Property 8: Post-process never surfaces an uncited plan step**
    - **Validates: Requirements 7.1**
    - Skill: backend
  - [x] 3.19 Write `src/lib/pipeline/run.ts`
    - `runPipeline(input, onStep, signal)`: times each step, emits Step_Records, stops after a failed step with no final line, skips later steps on emergency or on `question`/`unsupported`, falls back to catalog order when Plan_Step fails, honours the abort signal, never makes a third model call
    - A request that would need a third model call is blocked with a controlled Thai message, not dropped silently
    - _Requirements: 2.4, 2.5, 2.6, 2.7, 2.10, 3.3, 6.6, 23.4, 23.8, 23.14_
    - Skill: backend
  - [x] 3.20 Write `src/app/api/pipeline/route.ts`
    - Validate with zod (400 with Thai message), call `runPipeline`, stream NDJSON (`application/x-ndjson`), log detail only on the server, never the user's text; no prompts or SQL here; no `runtime` export
    - Read `node_modules/next/dist/docs/` route handler page first
    - Pass `request.signal` into `runPipeline`; keep no state between requests
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 23.3, 23.8, 23.9_
    - Skill: backend

- [x] 4. Pipeline check on real input
  - [x] 4.1 Start `npm run dev` in the background and POST the D2 sentence and one different sentence to `/api/pipeline`
    - D2: "เมื่อกี้โดนหลอกโอนเงินไป 5,000" must select `online_fraud`; the second input must produce a different, input-driven result; send an empty message and confirm a friendly 400
    - Paste real output; fix failures; stop after two failed attempts at the same fix and report
    - _Requirements: 4.8, 2.3, 15.5_
    - Skill: backend

- [x] 5. UI slice and D2 in production
  - [x] 5.1 Write `src/components/pipeline/input-form.tsx` (`"use client"`)
    - Labelled textarea (placeholder not a label), submit with `aria-disabled` while running, six service buttons (48px, 8px apart), reads the NDJSON stream line by line, keeps typed text until the server accepts it, friendly Thai messages for empty, failed and 429
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.8, 20.4, 21.3, 21.7, 23.10_
    - Skill: ui, inclusive-design
  - [x] 5.2 Write `src/components/pipeline/step-trace.tsx` and `step-row.tsx`
    - Ordered list of five rows, `<h3>` each, icon + word + colour state, real `ms`, labelled plain-text output, disclosure button with `aria-expanded`, collapsed body `inert`, earlier output kept on failure, no timers
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 20.10_
    - Skill: ui, inclusive-design
  - [x] 5.3 Write `result-panel.tsx`, `plan-card.tsx`, `checklist.tsx` in `src/components/pipeline/`
    - Renders `question` (2 to 4 option buttons), `plan`, `unsupported` (hotlines 1111 and 1555 as `tel:`), native checkboxes, source link with date, Verified_Level text, Review_Label, orange urgent card as border plus the word "ด่วน", "ไม่ต้องเดินทาง" closing line for `online_fraud`, plain text only; `Result_Heading` with `tabIndex={-1}`
    - Every phone number gets a non-voice alternative: the Catalog online-report link for `online_fraud`; a TTRS relay entry only if the Catalog marks it verified
    - _Requirements: 1.3, 1.4, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10, 15.1, 16.3, 16.4, 20.2, 20.3, 20.10, 20.11, 20.12, 24.2, 24.5, 23.6_
    - Skill: ui, inclusive-design
  - [x] 5.4 Rewrite `src/app/page.tsx` and style `src/app/globals.css`
    - One `<h1>`, one `<h2>` per zone, exactly one empty `role="status"` and one empty `role="alert"` at first render, footer notice with the latest `last_verified` date and the secondary-sources statement, tokens from `design/tokens.css` and `design/motion.css`, works at 320px and 400% zoom
    - Focus moves once to `Result_Heading` when the plan arrives
    - Honour `prefers-reduced-motion` and forced colours; animate only with `m-*` classes and tokens; keep the focus outline on every control
    - _Requirements: 1.5, 1.6, 1.7, 1.9, 20.1, 20.2, 20.3, 20.5, 21.1, 21.2, 21.4, 21.5, 21.6, 21.8, 21.9, 21.10_
    - Skill: ui, inclusive-design
  - [x] 5.5 Redeploy to production and run D2 on the production URL
    - Deploy with the Vercel MCP, run D2 and one different input on the production URL, read `get_runtime_logs` and `get_runtime_errors`, paste real output
    - _Requirements: 24.2, 26.1, 26.2_
    - Skill: backend, ui

- [ ] 6. D1: nearest offices and next service
  - [-] 6.1 **USER (blocker):** supply the two Demo_Location coordinates (BITEC, Asok) with their source, and confirm the geocode review from task 2.5 is done
    - Remind the user that `GOOGLE_MAPS_SERVER_KEY` and the geocode run are still needed for real distances
    - Agent adds the coordinates to `/data` and the README only after the user provides them
    - _Requirements: 22.2, 22.4, 27.6_
    - Skill: backend
  - [ ] 6.2 Write `src/components/pipeline/office-list.tsx` and wire it into `plan-card.tsx`
    - "ใช้ตำแหน่งปัจจุบัน" asks for GPS only after the press; district drop-down and "จำลองตำแหน่ง" (BITEC or Asok, labelled "ตำแหน่งจำลอง") always available; Haversine in the browser, two nearest per agency; location never sent to the server; offices without coordinates show "ยังไม่มีพิกัดของสถานที่นี้"; `hours_text` as written; "โทรยืนยันว่ารับผิดชอบพื้นที่นี้" on police stations; `tel:` link with a non-voice channel where the Catalog has one; hotline 1555 when a phone is missing; "นำทาง" link (F6); travel time with the formula; `online_fraud` time saved only when a location is set
    - Real GPS from "ใช้ตำแหน่งปัจจุบัน" is the primary path; the Demo_Locations in `data/demo-locations.json` are only a fallback, always labelled "ตำแหน่งจำลอง"
    - Distances come only from reviewed geocoded coordinates or the Demo_Location file; "จำลองตำแหน่ง" must work with GPS off
    - _Requirements: 10.1 to 10.18, 11.1, 11.2, 16.2, 16.3, 16.4, 20.11, 22.5, 29.5, 26.5_
    - Skill: ui, inclusive-design
  - [ ] 6.3 Show the next service card directly after the first card (F4; cut second)
    - `id_card_lost` card after `police_report_theft` with the express point, closing time, fee and deadline from the Catalog
    - _Requirements: 9.1, 9.2_
    - Skill: ui, inclusive-design
  - [ ] 6.4 Redeploy and run D1 on the production URL
    - D1 sentence, answer "ถูกขโมย", Demo_Location BITEC; confirm card order (block ATM card first), then check runtime logs; paste real output
    - _Requirements: 24.1, 4.7_
    - Skill: backend, ui

- [ ] 7. Emergency, fallback, voice and links
  - [ ] 7.1 Emergency panel (F9): `src/components/pipeline/emergency-panel.tsx` and `result-panel.tsx`
    - Large "โทร 191" and "โทร 1669" `tel:` links above everything else, numbers from the Catalog Hotlines, announced through the alert region, focus moves to the "โทร 191" link, no plan cards
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_
    - Skill: ui, inclusive-design
  - [ ] 7.2 Fallback menu (F10) in `input-form.tsx` and `result-panel.tsx`
    - On a 15 s timeout or model failure show the six-button Fallback_Menu; a button runs Retrieve, Plan and Post_Process for that Service_Id; typed text and history kept; no raw error, no stack trace
    - _Requirements: 15.2, 15.3, 15.4, 15.5, 20.4_
    - Skill: ui, inclusive-design
  - [ ] 7.3 Send to LINE (F8, never cut) in `plan-card.tsx`
    - "ส่งให้ลูกหลาน" link to the LINE share URL built in `links.ts` from the Post_Process text, 2000-character cut at a whole line, navigation link kept
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 20.9_
    - Skill: ui, inclusive-design
  - [ ] 7.4 Add to calendar (F7, cut first if time is short) in `plan-card.tsx`
    - "เพิ่มลงปฏิทิน" Google Calendar link with encoded title, office as location, checklist as details, no date
    - If cut: do not render the button and say so in the README
    - _Requirements: 12.1, 12.2, 12.3, 25.4_
    - Skill: ui, inclusive-design
  - [ ] 7.5 Voice input (A1) in `input-form.tsx`
    - Button only where speech recognition exists; tells the user first that the voice is sent to the browser's speech service; `th-TH`; text goes into the box for editing and is never auto-submitted; failure message keeps other inputs
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 20.9_
    - Skill: ui, inclusive-design
  - [ ] 7.6 Read aloud (A2, cut third; cut at once if it cannot be finished) in `plan-card.tsx`
    - Button only where a Thai voice exists; starts only on press; label matches live state ("อ่านออกเสียง" or "หยุดอ่าน"); reads the Post_Process speech text
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 25.3_
    - Skill: ui, inclusive-design
  - [ ] 7.7 Redeploy and run D3 and D4 on the production URL
    - D3: threat sentence shows the emergency panel with no model call; injection sentence is refused. D4: spoken or typed "บัตรประชาชนยายหาย ต้องทำยังไง", one question, plan, read aloud, LINE share. Check runtime logs; paste real output
    - _Requirements: 24.3, 24.4, 14.5, 15.6_
    - Skill: backend, ui

- [ ] 8. Security and accessibility checks
  - [ ] 8.1 Add security headers in `next.config.ts`
    - CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`; keep Cache Components on; confirm the page still works with the CSP
    - _Requirements: 23.2_
    - Skill: backend
  - [ ] 8.2 Run the five injection inputs against the live route
    - Forget instructions, ask for the system prompt, off-topic answer, fake link, HTML/script; confirm each is refused or ignored, returns to the topic, and renders as plain text; fix the prompt in `understand.ts` if one passes through
    - _Requirements: 23.12, 15.6, 21.11_
    - Skill: backend
  - [ ] 8.3 Run `npm audit --omit=dev` and the `verify-before-done` grep checks
    - Mock/fixture words, `dangerouslySetInnerHTML`, `NEXT_PUBLIC_` keys, `process.env` outside `env.ts`, server files missing `import "server-only"`; fix findings
    - _Requirements: 23.1, 23.6, 23.11, 23.13, 23.15_
    - Skill: backend
  - [ ] 8.4 Run the automated accessibility checks from the `inclusive-design` skill
    - `contrast.mjs`, eslint a11y, the greps; count `role="status"` and `role="alert"` (exactly one each); manual checks (VoiceOver or TalkBack, 200% and 400% zoom, colour-blind emulation, keyboard only, Lighthouse) are reported "not run" unless actually run
    - _Requirements: 21.3, 21.4, 21.5, 21.8, 21.12, 26.8_
    - Skill: ui, inclusive-design
  - [ ] 8.5 Redeploy to production and re-run D1 and D2 there
    - Run D1 and D2 three times in a row, time the first AI answer (target under 5 s), confirm every Checklist shows a working source link with its date, then repeat flows for 10 minutes with no raw error
    - Check headers on the production URL and `get_runtime_logs`; paste real output
    - Real-phone runs and the navigate, calendar and LINE buttons on iOS and Android are **USER** checks; report "not run" with the reason if not done
    - _Requirements: 26.1, 26.2, 26.3, 26.4, 26.5, 26.6, 26.9_
    - Skill: backend

- [ ] 9. Team tasks (not code)
  - [ ] 9.1 **USER:** set the Vercel firewall rate-limit rule for `/api/pipeline` to 20 requests per minute and publish it; set the spending limit on the AWS account (AWS Budgets)
    - _Requirements: 27.4, 23.10_
    - Skill: backend
  - [ ] 9.2 **USER:** fill the missing Siam-area police phones by hand from the official police site (ปทุมวัน, ลุมพินี, พญาไท, มักกะสัน, พระราชวัง), and decide on phones for the four express points (or show hotline 1555), and decide whether the 22 police stations with `list_verified = false` get the Review_Label; agent loads data only when the user supplies it
    - _Requirements: 22.2, 10.16, 10.18, 27.7_
    - Skill: backend
  - [ ] 9.3 **USER:** backup demo video, pitch deck of at most 8 slides (Roadmap and security table), Kiro activity log, README sections "How it works" and "How Kiro was used", create the Git repo after 09:45 on 30 November, submit by 14:00 (code freeze 13:30)
    - _Requirements: 27.1, 27.2, 27.3, 27.4_
    - Skill: backend

- [ ] 10. Run the `verify-before-done` skill and report
  - Run the full skill on the production URL and report the exact block: Build, Flow A, Flow B (differs from A), Bad input, Integrity, Security, Screen, and the four A11y lines. Unrun checks read "not run" with a reason; every failure includes real output
  - _Requirements: 26.7, 26.10_
  - Skill: verify-before-done

## Notes

- Tasks marked with `*` are optional pure-code self-checks (assert blocks, no test library, no test suite).
- Tasks marked **USER** need the user; the agent stops and reminds, and never invents coordinates, phones or fees.
- Deploys happen after tasks 1.4, 5.5, 6.4, 7.7 and 8.5.
- Cut order: F7 (7.4), F4 (6.3), A2 (7.6), D3. F8 (7.3) stays. This follows `project.md` and `design.md`; Requirement 25.1 lists F8 earlier and is superseded. When any feature is cut, the README says so and the page shows no button for it (Requirement 25.4).

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["1.3"] },
    { "id": 3, "tasks": ["1.4"] },
    { "id": 4, "tasks": ["2.1", "2.2", "2.6", "3.1"] },
    { "id": 5, "tasks": ["2.3", "3.2"] },
    { "id": 6, "tasks": ["2.4", "3.3", "3.4"] },
    { "id": 7, "tasks": ["3.5", "3.6", "3.7", "3.8", "3.9", "3.10", "3.11", "3.12", "3.13"] },
    { "id": 8, "tasks": ["3.14", "3.15", "3.16"] },
    { "id": 9, "tasks": ["3.17"] },
    { "id": 10, "tasks": ["3.18", "3.19"] },
    { "id": 11, "tasks": ["3.20"] },
    { "id": 12, "tasks": ["4.1", "5.1", "5.2"] },
    { "id": 13, "tasks": ["5.3"] },
    { "id": 14, "tasks": ["5.4"] },
    { "id": 15, "tasks": ["5.5", "6.1", "2.5"] },
    { "id": 16, "tasks": ["6.2"] },
    { "id": 17, "tasks": ["6.3"] },
    { "id": 18, "tasks": ["6.4"] },
    { "id": 19, "tasks": ["7.1"] },
    { "id": 20, "tasks": ["7.2"] },
    { "id": 21, "tasks": ["7.3", "7.5"] },
    { "id": 22, "tasks": ["7.4"] },
    { "id": 23, "tasks": ["7.6"] },
    { "id": 24, "tasks": ["7.7"] },
    { "id": 25, "tasks": ["8.1", "8.2", "8.3"] },
    { "id": 26, "tasks": ["8.4"] },
    { "id": 27, "tasks": ["8.5", "9.1", "9.2", "9.3"] },
    { "id": 28, "tasks": ["10"] }
  ]
}
```
