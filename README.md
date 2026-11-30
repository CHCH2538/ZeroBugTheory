# ZeroBugTheory
ที่เดียว: a single-page, mobile-first Thai chat app. A resident describes a government-service problem in one sentence (typed or spoken), or taps one of three suggestion cards. The app picks the service, asks at most two sorting questions, and returns a checklist with sources, the nearest offices, and link buttons for navigation, calendar and LINE sharing. It is built for older users, screen reader and keyboard users, and caregivers (WCAG 2.2 AA floor).

Production URL: https://zerobugtheory.vercel.app

The project was first called Bangkok Flow. Folder, file and table names that contain `bangkok-flow` or `bangkok_flow` (the catalog folder, the MVP spec, the migrations) keep the old name, and the original MVP spec still uses it.

## Status
- Built: chat page with a big speak button ("กดแล้วพูดเล่าเรื่อง", speech to text through `POST /api/transcribe`; the text is shown for checking and is never sent automatically), suggestion cards (police report for theft, lost ID card, online fraud), `POST /api/pipeline` (streams each step), visible step trace, checklist card with sources, next service, nearest offices with navigate link, add to calendar (Google Calendar link), send to LINE, read aloud, text size control (A-, A, A+), emergency panel (191, 1669), fallback menu of all six services.
- Kept from the cut order: calendar (F7), next service (F4) and read aloud (A2).

## How it works

`POST /api/pipeline` runs five steps and streams each step's result to the page as it finishes (the step trace on screen shows them):

1. **pre_process** (code): trims text, masks long number runs, checks emergency words. An emergency skips the rest and shows 191 and 1669.
2. **understand** (Bedrock call 1): picks one service and condition, or asks one sorting question (at most two). The user's text is treated as data.
3. **retrieve** (Supabase): reads that service's documents, steps, fee, source, hotlines and offices. No model.
4. **plan** (Bedrock call 2): orders the retrieved steps and cites their item ids. It cannot add facts.
5. **post_process** (code): drops any step with an unknown item id, formats fee and labels, builds the read-aloud and LINE text.

Distances are computed in the browser from the user's chosen location; the location is not sent to the server.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Copy `.env.example` to `.env.local` and fill in the values first. The app is then at `http://localhost:3000`.

Database setup (once): apply the SQL in `supabase/migrations/`, then load `data/` into the catalog tables. The script prints row counts only.

```bash
node --env-file=.env.local scripts/load-catalog.mjs
```

Self-check of the pure helpers (distance, travel time, links, LINE text cut, number masking, staleness, item ids):

```bash
node --experimental-strip-types scripts/selfcheck.ts
```

Environment variables (names only; values go in `.env.local` and Vercel): `AI_PROVIDER` (must be `bedrock`), `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `BEDROCK_MODEL_ID`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `OPENAI_API_KEY` and `GPT_VOICE_MODEL` (OpenAI speech to text for the voice button; checked only when it is used). `VERCEL_OIDC_TOKEN` is set by Vercel (`vercel env pull`) and the app does not read it. `GOOGLE_MAPS_SERVER_KEY` is used only by `bangkok-flow-catalog/scripts/geocode.mjs`.

## Stack

- **App:** Next.js 16 (App Router, TypeScript), Tailwind CSS 4
- **Data:** Supabase (Postgres, catalog tables; no vector search)
- **Model:** Amazon Bedrock (Converse API) for Thai text and generation; OpenAI speech to text (`GPT_VOICE_MODEL`) for the voice button
- **Hosting:** Vercel

## Security

- Security headers, including a Content-Security-Policy, are set in `next.config.ts`.
- All input is validated on the server before use. Keys stay on the server.
- The server route is rate limited to 120 requests a minute per IP on Vercel.
- The rules the build follows are in `.kiro/skills/backend/references/security.md`, organised by the OWASP Top 10:2025.

## How Kiro was used

The app was built spec-first in Kiro. The exported Kiro sessions are in `Kiro Session.zip` (one zip per session).

- **AI pipeline:** Kiro wrote the requirements, design and task list in `.kiro/specs/bangkok-flow-mvp/`, then carried out the tasks in order: the Supabase schema and catalog load, the five pipeline steps (`src/lib/pipeline/steps/`), the two Bedrock calls with zod-validated tool output, the `runPipeline` wiring and the streaming `/api/pipeline` route. Most tasks are a separate commit (see `git log`).
- **Page:** the step trace, checklist card, office list, LINE share, read aloud, emergency panel and fallback menu came from the same task list. The chat redesign (the name ที่เดียว, new palette, text size control, speak button) has its own spec in `.kiro/specs/chat-ui-redesign/`.
- **Rules Kiro followed:** the steering files in `.kiro/steering/` (architecture, project rules, security floor, inclusive design) and the skills in `.kiro/skills/` (`backend`, `ui`, `inclusive-design`, `verify-before-done`).

## Prepared before the event

Declared here as the rules require. None of it contains AI logic or AI output.

- **Scaffold:** the unmodified `create-next-app` project, plus font loading and CSS imports in `src/app/layout.tsx` and `src/app/globals.css`, and a placeholder `src/app/page.tsx`.
- **Libraries installed:** `@supabase/supabase-js`, `@aws-sdk/client-bedrock-runtime`, `zod`, `server-only`. No code called them before the event.
- **Design:** `design/tokens.css`, `design/motion.css`, `design/DESIGN.md`. Token values adapted from the "Quantum Systems" template by Meng To. During the event the colours were replaced with the cream and green chat palette; type, spacing, radius and motion tokens are unchanged. The six icons in `src/components/pipeline/icon.tsx` are copied from Lucide (ISC License), added during the event.
- **Agent guidance:** the Kiro skills and steering files under `.kiro/`, including the `inclusive-design` skill (WCAG 2.2 AA floor, universal and inclusive design) and its token contrast check. Sources and licences are listed in `.kiro/CREDITS.md`.
- **Lint:** `eslint.config.mjs` turns on the full recommended rule set of `eslint-plugin-jsx-a11y` (already installed with `eslint-config-next`).
- **Config:** `.gitignore`, `.env.example`, `.vscode/settings.json`, and the security headers in `next.config.ts`.
- **Hosting setup:** the Vercel project was created and linked, one environment variable was added, and the rate-limit rule was staged. Nothing was deployed before the event.

## Data sources
All datasets come from `bangkok-flow-catalog/` (compiled 2026-11-25, copied unchanged into `data/` on 2026-11-30). The folder is in this repo with its own README, schema, seed, geocoding script and `geocode_review.csv`; the four files in `data/` are byte-identical to `bangkok-flow-catalog/catalog/`. Every service has `verified_level: secondary_sources`: the facts come from news and articles that cite the agencies, not from the agencies' own notices. The app says this in its footer. `last_verified` is the date a row was last checked; the app shows "ควรโทรยืนยัน" when it is more than 90 days old.

| File in `data/` | Content | Source |
| --- | --- | --- |
| `services.json` | 6 services: documents, steps, fee, deadline, office rule, online channel | The `sources` list inside each service (brandinside.asia, legardy.com, thairath.co.th, ktc.co.th, thansettakij.com and others). All six are `secondary_sources` |
| `agencies.json` | 7 agencies with hotline and website | metro.police.go.th, bangkok.go.th, thaipoliceonline.go.th, mdes.go.th/AOC1441, gecc.dlt.go.th |
| `hotlines.json` | 6 hotlines | Per-row `source`. 191, 1669 and 1111 are "ข้อมูลทั่วไป (ควรยืนยัน)" with no source link |
| `offices.csv` | 156 offices: 50 district offices, 19 BMA express points, 5 transport offices, 82 police stations | Per-row `source_url`; lists in `bangkok-flow-catalog/README.md` |

Open gaps (from the catalog README, still open):
1. Police station lists for บก.น. 1, 4 and 8 are incomplete (`list_verified = false`).
2. No police jurisdiction polygons exist, so the app tells the user to call the station to confirm it covers the area.
3. District office hours are a generic value; check each district.
4. Addresses and hours for transport offices 1, 3, 4 and 5 are missing.
5. The rule for driving licences expired more than 1 year is disputed between sources (`verify: true` on `dl_renew_5y`).
6. Hotlines 191, 1669 and 1111 have no source link.
7. The late fee for an ID card after 60 days is "up to 100 baht" in most sources; one article says 200.

Other values:
- **Coordinates:** `lat` and `lng` in `offices.csv` come from Google Maps Geocoding through `bangkok-flow-catalog/scripts/geocode.mjs`, then a human review of `geocode_review.csv`. Status: geocoded and reviewed by the team on 2026-11-30; all 156 offices have coordinates and are loaded in the database. Google Maps Platform terms limit how long coordinates may be stored; check the current terms before keeping them beyond the event.
- **Travel speed:** 19.1 km/h, TomTom Traffic Index average speed for Bangkok. Source URL and date: not recorded, to be filled in.
- **Demo locations (BITEC, Asok):** `data/demo-locations.json`. BITEC (บางนา) 13.6707, 100.612. Asok 13°44′13.32″N, 100°33′37.51″E converted to 13.737033, 100.560419 (13 + 44/60 + 13.32/3600; 100 + 33/60 + 37.51/3600). Source: supplied by the team in the Kiro chat on 2026-11-30; the original source of the coordinates was not stated. Used only as the fallback "ตำแหน่งจำลอง"; real GPS is the primary path.
