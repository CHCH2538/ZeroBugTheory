# Vercel deploy

## Platform facts (as of October 2026; these override older knowledge)

- Use the default Node.js runtime. Do not add `export const runtime = 'edge'`; the Edge runtime is deprecated.
- Streaming and server-sent events work on the Node.js runtime with no configuration.
- Default function time limit is 300 seconds on all plans. A multi-step AI route needs no `maxDuration` setting unless it can exceed that.
- Request and response bodies are capped at 4.5 MB (`413 FUNCTION_PAYLOAD_TOO_LARGE`). Resize photos in the browser before upload.
- Node.js 22 or later. Node.js 20 deployments fail.
- Python 3.12 to 3.14 is supported. FastAPI and Flask deploy from their entry file with no adapter.
- Next.js ships version-matched docs in `node_modules/next/dist/docs/`. Read the relevant page there before writing Next.js code.

## First deploy

Do this with an empty shell, before any feature code.

```bash
vercel project create zerobugtheory
vercel link --yes --project zerobugtheory
vercel deploy
```

Always pass `--project zerobugtheory`. A bare `vercel link --yes` names the project after the folder, `ZeroBugTheory`, and Vercel rejects capital letters with a 400 error. If the project already exists, skip the `create` line.

`vercel deploy` prints a preview URL. `vercel --prod` deploys to production.

## Environment variables

- Local values live in `.env.local` (gitignored).
- Add each one to Vercel: `vercel env add NAME production`. The value is typed at the prompt or piped from a file. Never put a secret on the command line or in a committed file.
- A human adds secrets. If a secret is missing, stop and ask; do not invent a value.
- Names with a public prefix (`NEXT_PUBLIC_`, `VITE_`) are sent to the browser. Keys never get that prefix.
- Changing a variable needs a new deploy to take effect.
- `vercel env ls` shows which names exist per environment.

## After every deploy

1. Open the URL and run one real input end to end.
2. On any error: `vercel logs --deployment <url>` and `vercel inspect <url>`.
3. Typical causes, in order: a missing environment variable in that environment, a body over 4.5 MB, a file read that works locally but is not in the bundle.

## The demo URL

- Preview URLs can require a Vercel login, so judges may not be able to open them. Demo from the production URL.
- Check the production URL in a signed-out browser window.

## Rollback

```bash
vercel rollback <deployment-url>
```

After a rollback, new production deploys do not go live until `vercel promote <deployment-url>` is run.

## Do not

- Do not remove projects, domains or environment variables.
- Do not deploy unverified changes to production after the feature freeze.
- Do not add `vercel.json` settings that are not needed.
