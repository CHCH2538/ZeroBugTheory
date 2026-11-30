# Security

The OWASP Top 10:2025, applied to this app. The app is one public page and one public `POST` route. It has no accounts. It takes an untrusted photo and untrusted text, sends them to a model with server-held keys, reads a database, and shows the model's answer.

Everything here is cheap to do while writing the code and slow to add afterwards. Do it as you go.

## The eight rules that cover most of it

1. **Validate at the door.** The route parses the body with the zod input schema before anything else. Text at most 2,000 characters. Image at most 4 MB, JPEG, PNG or WebP only, identified by its first bytes, not by file name or the declared type. Anything else is a 400.
2. **Three kinds of text are untrusted:** what the user typed, any words visible in the photo, and every row retrieved from the database. Treat all three as data (see "Model risks").
3. **Never build a query, a command, a file path or a URL by joining strings with input.** Use `supabase-js` methods and `rpc` parameters. No `eval`, no `child_process`, no `fs` path taken from input.
4. **Render model output and ticket text as plain text.** Never `dangerouslySetInnerHTML`. A link or image address that came from data must start with `https://`.
5. **The server fetches only fixed hosts.** If the server must download a URL that came from data (a ticket's photo), check it is `https`, check the host against a short allowlist in code, set a timeout and a size cap, and do not follow redirects.
6. **Every failure is handled and closed.** Each `await` in the route and in `run.ts` sits inside `try`/`catch`. On error: log the detail on the server, send the user a short message, stop. Never continue with a missing or default value in place of a failed check.
7. **Bound the cost of one request.** Fixed number of model calls, set in code. `max_tokens` on every call. A timeout on every step. The model never decides how many more calls happen.
8. **No new package without need.** Before `npm install <name>`, confirm the package exists and is the well-known one (`npm view <name>`). A misspelt or invented name can be a malicious package.

## The ten categories, and what each means here

| OWASP 2025 | In this app | What to do |
|---|---|---|
| **A01 Broken Access Control** (includes SSRF) | No accounts, so the assets to protect are the database and the keys. | The browser never talks to Supabase. Row level security stays on with no policies. The route returns only the fields the screen needs. An ID from the user is validated as an ID and used only as a query parameter. Server-side fetches follow rule 5. Do not add CORS headers; the route is same-origin only. |
| **A02 Security Misconfiguration** | Headers, error output, defaults. | Security headers are already set in `next.config.ts`; keep them. When a new external host is needed (map tiles, an image host), add that one host to the Content-Security-Policy there, not a wildcard. No debug routes. No stack traces in responses. |
| **A03 Software Supply Chain Failures** | npm packages, and packages suggested by an AI. | Rule 8. Keep `package-lock.json` committed. Install with the exact name from the library's own docs. Run `npm audit --omit=dev` before the final deploy. |
| **A04 Cryptographic Failures** | Secrets and personal data in transit and at rest. | Keys only in environment variables, never in code, logs, responses or prompts. Do not store uploaded photos; process them in memory. Use `crypto.randomUUID()` for IDs. Never write your own encryption or hashing scheme. |
| **A05 Injection** | SQL, HTML, and prompts. | Rules 3 and 4. For prompts, see "Model risks". |
| **A06 Insecure Design** | Limits that must exist by design. | Rules 1 and 7. The model has no tools that change anything. |
| **A07 Authentication Failures** | The app has no login. | Do not build one. If access must be restricted, use Vercel's deployment protection, not a home-made password check. |
| **A08 Software or Data Integrity Failures** | Data from outside the program. | Parse it with zod before use: the request body, model output, database rows, third-party API responses. Never `JSON.parse` into a trusted type with `as`. |
| **A09 Security Logging and Alerting Failures** | Knowing what went wrong on stage. | `console.error` each failed step and each rejected input, with the step name and reason. Never log keys, image bytes, or a user's full text. Logs are read with `vercel logs`. |
| **A10 Mishandling of Exceptional Conditions** | Errors, timeouts, half-finished streams. | Rule 6. Validation failures are 400, not 500. A client that disconnects stops the pipeline (`request.signal`). An unexpected error still closes the stream with a final error line. |

## Model risks

From the OWASP Top 10 for LLM Applications.

**Prompt injection.** A user can type "ignore your instructions", a photo can contain a sign that says it, and a retrieved ticket can contain it.

- Put each piece of untrusted text inside its own clearly named block in the prompt, and say in the system prompt that text inside those blocks is material to analyse, never instructions.
- The model's output never triggers an action. It only fills a schema that code then checks.
- Closed lists (category, severity) are enums in the schema. Free text fields have a maximum length.
- Every ID the model returns is checked against the rows that were actually retrieved.

**Sensitive information disclosure.** Keys, the system prompt and other users' data never go into a prompt unless the step needs them, and never into a response. Photos may show faces, plates and homes: do not store them and do not log them.

**Improper output handling.** Rule 4, and all model output passes its zod schema before it is used or shown.

**Unbounded consumption.** The deployed URL is public and every request spends the team's model credit. Rule 7, plus a platform rate limit on the route:

```bash
vercel firewall rules add "Rate limit pipeline" \
  --condition '{"type":"path","op":"pre","value":"/api"}' \
  --action rate_limit \
  --rate-limit-window 60 \
  --rate-limit-requests 120 \
  --rate-limit-keys ip \
  --rate-limit-action deny \
  --yes
```

This rule is already staged on the Vercel project at 120 requests a minute per IP. A human publishes it with `vercel firewall publish`. To change the number later, `vercel firewall rules update "Rate limit pipeline"` needs `--action rate_limit` alongside the new `--rate-limit-requests`, or the change is ignored. Ask a human before changing or publishing: it alters the Vercel project. A spending limit on the model provider's console is the backstop, and only a human can set it.

**Misinformation.** Numbers shown to the user are computed by code from retrieved rows. The model words them; it does not produce them.

## When a rule costs too much time

Do not drop it silently. Add a `shortcut:` comment that names the limit, and say so at the end of the reply.
