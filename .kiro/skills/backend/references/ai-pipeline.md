# AI pipeline

## Shape

- One server-side entry point, `runPipeline(input)`. It calls step functions in order and returns `{ steps, result }`.
- Each step is its own function with a typed input and a typed output.
- Each step records `{ name, startedAt, ms, ok, output | error }`. The interface renders that list, so keep it serialisable and free of secrets.
- Send step records to the browser as they finish (NDJSON or server-sent events) when that is quick to build. Otherwise return them all at the end.

## Chain for real

- Step N consumes the output of step N-1 **in code**, as an argument. Pasting earlier text into a later prompt is not enough on its own.
- Put logic between steps: branch on a classified type, change how many rows to retrieve by severity, skip a step when its input is empty.
- At least three AI steps, using more than one kind of model work (vision, text, embeddings, generation).

## Structured output

- Ask every non-final step for JSON that matches a schema. Validate it (zod, pydantic, or the SDK's structured-output feature).
- On a validation failure, retry once and include the validation error in the retry.
- Never parse prose with regular expressions.
- Give closed lists explicitly (categories, severities) and allow `"unknown"`.

## Pre-processing and post-processing (scored)

Before the model:
- Resize images, read EXIF location, strip zero-width characters, trim, reject empty input early.

After the model:
- **Numbers come from code, not from the model.** Time ranges, counts and distances are computed from retrieved rows (median, percentiles), then handed to the model to phrase.
- Check that every ID the model cites exists in what was retrieved. Drop the ones that do not.
- Sort, dedupe and clamp before display.

## No fabrication (breaking this disqualifies the team)

- No fixtures, sample responses, cached answers or "fallback" text that stands in for a model result.
- No `if (demo)` or environment-flag branches that change AI output.
- When a step fails, mark it failed and show a friendly message. Do not substitute a plausible result.
- Do not store an AI result to replay later.

## SDK correctness

- Before the first call to any SDK, read its installed types or bundled docs (`node_modules/<pkg>`, `site-packages/<pkg>`). Do not write method names from memory.
- Model names come from environment variables (for example `VISION_MODEL`, `EMBEDDING_MODEL`). Never hard-code a model ID you have not seen in the project's config.
- Keys come from environment variables and are used on the server only.

## This project's model provider

Vision, Thai text and generation use Claude through `@anthropic-ai/sdk` (installed). `new Anthropic()` reads `ANTHROPIC_API_KEY` from the environment. Model IDs come from `VISION_MODEL` and `TEXT_MODEL` (both `claude-opus-5-5`).

Older habits that return a 400 error on this model:

- `temperature`, `top_p` or `top_k`. Leave them out.
- `thinking: { type: "disabled" }` or a thinking token budget. Thinking is always on. Leave `thinking` out.
- Forcing a tool with `tool_choice` of type `any` or `tool`.
- Pre-filling the assistant's reply to force JSON.

Instead:

- Control speed with `output_config: { effort: "low" }`. Low took about 3.5 seconds for a one-sentence Thai answer in testing. Raise it only for a step that gets things wrong.
- Get JSON with the SDK's structured-output support (`output_config.format`, or `client.messages.parse`). Read the SDK's README in `node_modules/@anthropic-ai/sdk/` for the exact call.
- `response.content` is a list of blocks. Keep only blocks where `type === "text"`; thinking blocks come first.
- Check `stop_reason` before using the content. `"max_tokens"` means the answer was cut off; `"refusal"` means the model declined.
- Set `max_tokens` to at least 1024. Thinking uses part of it.
- Embeddings are not available from this provider. They come from the provider named in `EMBEDDING_MODEL`.

## Speed

- Run independent calls in parallel (`Promise.all`, `asyncio.gather`).
- Set a maximum output length on every call. Keep prompts short and specific.
- One timeout per step (about 30 seconds) with cancellation.
- One retry on rate-limit or 5xx errors, with a short backoff. No retry loops.
- Send images at the reduced size, never the original upload.

## Prompts

- State the role, the task, the output schema and the output language.
- Thai input stays verbatim. Do not translate before embedding; use a multilingual embedding model.
- Say which language each output is in: Thai for the resident, and whatever the team chose for staff.
- Tell the model to answer `"unknown"` when the input does not show the answer.
- Text the resident reads is interface copy: plain Thai, short sentences, common words, units on numbers, ranges as "X ถึง Y", and what they can do next. Rules in the `inclusive-design` skill, `references/patterns.md`, "Copy, including the AI's words".
- Describe the problem, never the person. No guesses about age, gender, ethnicity, disability or income from the photo or the writing style.
- Dialect, typos, mixed Thai and English, and non-Thai input are normal. Say in the prompt that they must not lower severity or priority.

## Embeddings and retrieval

- Stored vectors and query vectors use the same model and the same dimension. Record the model name next to the data.
- Retrieval returns rows with IDs. Pass the IDs through to the model and back.
- See `supabase-pgvector.md` in this folder for the table, index and query.

## Logging

- Log step name, duration and token usage.
- Never log keys, full prompts containing personal data, or image bytes.

## After every change

Run the flow on two different real inputs and confirm the outputs differ in a way that follows from the inputs. Then follow the `verify-before-done` skill.
