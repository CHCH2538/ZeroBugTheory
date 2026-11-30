---
name: backend
description: Build and ship the server side of this app, securely. Covers the multi-step AI pipeline (model calls, prompts, structured output, embeddings, retrieval, step trace), the Supabase Postgres database with pgvector (tables, SQL, similarity search, data loading, embedding job), Vercel (deploys, environment variables, server routes, logs, rollback), and security against the OWASP Top 10 (input validation, uploads, injection, prompt injection, SSRF, headers, rate limits, error handling). Use when writing or changing any model call, prompt, embedding, retrieval, SQL, Supabase query, data load, server route, upload, environment variable or deploy, when debugging a server or deployed error, or when asked about security.
---

# Backend

Read the reference that matches the task **before** writing code. Read only the ones you need.

| Task | Read |
|---|---|
| A model call, prompt, embedding, retrieval step, or the pipeline that chains them | `references/ai-pipeline.md` |
| A table, SQL, a Supabase query, loading data, the embedding job | `references/supabase-pgvector.md` |
| A deploy, an environment variable, a server route or function, an error on the deployed site | `references/vercel-deploy.md` |
| Anything that accepts input, handles an upload, fetches a URL, builds a prompt from outside text, or changes headers or config | `references/security.md` |

A prompt whose output the resident reads also follows the `inclusive-design` skill (plain Thai, no guesses about the person, dialect never lowers severity).

A task that touches two areas reads both. A new pipeline step that queries the database reads the first two. The route handler and every step that puts user or database text into a prompt also read `references/security.md`.

## Rules that hold everywhere

- **No fabricated output.** No fixtures, cached answers, or fallback text standing in for a model result. A failed step is shown as failed.
- **Keys stay on the server.** Read them from environment variables. Never in browser code, never under a public prefix (`NEXT_PUBLIC_`, `VITE_`), never committed.
- **Do not write an API from memory.** Read the installed SDK's types or bundled docs first. Model names come from environment variables.
- **Numbers come from code.** Ranges, counts and distances are computed from retrieved rows, then given to the model to phrase.
- **Request bodies are capped at 4.5 MB on the host.** Images are resized in the browser before upload.
- **Each AI step is recorded** as `{ name, startedAt, ms, ok, output | error }` so the interface can show it.

When the change is finished, run the `verify-before-done` skill.
