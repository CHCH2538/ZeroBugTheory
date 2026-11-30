---
inclusion: always
---

# Code and file architecture

Next.js 16 App Router, TypeScript, one page, one server route. Before creating a file, find its place below. If nothing fits, ask.

## Where things go

```
src/
  app/                        Routing only. No business logic here.
    layout.tsx  page.tsx  globals.css
    api/pipeline/route.ts     The pipeline route. POST.
    api/transcribe/route.ts   Speech to text for the voice button. POST, multipart audio, returns { text, ms }.
  components/                 React components. One component per file.
    pipeline/                 input-form.tsx, step-trace.tsx, step-row.tsx, result-panel.tsx
  lib/                        Everything that is not UI.
    pipeline/
      run.ts                  runPipeline(input, onStep): calls the steps in order
      schema.ts               zod schemas and their types: input, each step's output, StepRecord, result
      steps/                  One file per AI step: its prompt, its model call, its validation
    ai/
      bedrock.ts              The one BedrockRuntimeClient
      embeddings.ts           The one embeddings client
    db/
      supabase.ts             The one Supabase client
      tickets.ts              Queries. One exported function per query
    env.ts                    The only file that reads process.env
    shared/                   Pure helpers that are safe in the browser (formatting, image resize)
scripts/                      One-off jobs (data pull, embedding job). Run with: node --env-file=.env.local
supabase/migrations/          SQL. Create files with: supabase migration new <name>
data/                         Reference data files
design/                       tokens.css, motion.css, DESIGN.md
```

`app` is for routing; code lives in `components` and `lib`. This is the "store project files outside of `app`" layout from the Next.js docs.

## Who may import whom

```
app/page.tsx        ->  components
app/api/.../route   ->  lib/pipeline
components          ->  lib/shared, and types from lib/pipeline/schema
lib/pipeline        ->  lib/ai, lib/db, lib/env, lib/shared
```

- Never the other way. `lib` never imports from `components` or `app`.
- Components never import `lib/ai`, `lib/db`, `lib/env` or `lib/pipeline/run`. They get data as JSON from `/api/pipeline`.
- From `lib/pipeline/schema.ts`, components use `import type` only.
- A step never imports another step. `run.ts` does the wiring.

## Server and client

- Components are Server Components by default. Add `"use client"` only to a component that needs state, an event handler or a browser API, and put it as low in the tree as possible. `page.tsx` stays a Server Component.
- Every file in `lib/ai`, `lib/db`, `lib/pipeline` and `lib/env.ts` starts with `import "server-only";`. The build then fails if browser code imports it.
- The browser talks to the server through `POST /api/pipeline` and `POST /api/transcribe` (voice button only) and nothing else. No Server Actions for the pipeline, because the route can stream each step as it finishes.
- Cache Components is on in `next.config.ts`. A Server Component that awaits request-time data (a fetch, a query, `cookies()`, `headers()`, `searchParams`) must sit inside `<Suspense>` or the build fails. Pages here do not fetch, so this should not come up. If it does, add the `<Suspense>` with a fallback; do not turn the setting off.
- Do not add `export const runtime = "edge"`.

## The route handler

- `export async function POST(request: Request)`, using the web `Request` and `Response`.
- It does three things only: validate the body with the zod input schema, call `runPipeline`, serialise the output. No prompts and no SQL in this file.
- Invalid input returns status 400 with `{ "error": { "message": "..." } }`, written for the user.
- The response is a `ReadableStream` of newline-delimited JSON (`application/x-ndjson`): one line per step record as it finishes, then one final line with the result.
- Never send a raw error object or a stack trace. Log the detail with `console.error` on the server.

## Pipeline code

- A step is one exported async function with a typed input and a typed output, for example `classify(input: ClassifyInput): Promise<ClassifyOutput>`.
- A step reads nothing but its arguments and the shared clients. No globals, no request object.
- The prompt is a constant in the step's own file, next to the call that uses it. No shared prompts file.
- Structured output: Bedrock Converse with `toolConfig` holding one tool whose `inputSchema.json` comes from `z.toJSONSchema(schema)`, and `toolChoice: { tool: { name } }`. Read `toolUse.input` from the response and validate it with the zod schema. Abort with `client.send(command, { abortSignal })`. Check the installed SDK's types before writing the call.
- `run.ts` times each step, builds its `StepRecord`, and passes it to `onStep`. Independent steps run in `Promise.all`. When a step fails, the steps that depend on it do not run.

## TypeScript

- `strict` stays on. No `any`. No `as` casts on data from outside the program (request bodies, model output, database rows): parse it with zod instead.
- Types come from schemas with `z.infer`. Do not hand-write a type that a schema already describes.
- Named exports only, except the Next.js files that require a default export (`page.tsx`, `layout.tsx`).
- No barrel files (`index.ts` that re-exports). Import from the file itself, using the `@/` alias.
- File names are kebab-case: `step-row.tsx` exports `StepRow`.
- Only `lib/env.ts` reads `process.env`. It checks that each variable exists and exports them, except `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`, which it only checks (the AWS SDK reads them). `AI_PROVIDER` must be `bedrock`, otherwise it throws. One model id, `BEDROCK_MODEL_ID`, serves every Bedrock call. Speech to text uses OpenAI: `OPENAI_API_KEY` and `GPT_VOICE_MODEL`, read through `voiceEnv()` so a missing key breaks only the voice button. No variable carries the `NEXT_PUBLIC_` prefix.
- Functions, not classes.

## Do not create

- A `utils.ts` or `helpers.ts` catch-all, a `types/` folder, a `services/` layer, or a `hooks/` folder for a single hook.
- A state library, a data-fetching library, or a wrapper around `fetch`. One `fetch` call to `/api/pipeline` is enough.
- A second route, a second page, or middleware (`proxy.ts`), unless asked.
