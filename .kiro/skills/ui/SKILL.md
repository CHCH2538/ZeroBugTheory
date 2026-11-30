---
name: ui
description: Build and polish this app's interface. Covers the fixed design tokens, Thai-ready typography, layout, the visible AI step trace, loading, empty and error states, photo input, subtle motion (enter, press, hover, expand, step states, result reveal), the accessibility floor, composition and interface copy. Use when creating or changing any page, component, layout, style, animation, transition, hover or loading effect, or copy, or when a screen looks static, generic or cheap.
---

# UI

The build checklist for every screen in this app: layout, type, states, input and motion. The visual direction is fixed in `design/DESIGN.md`.

## Order of work

1. Read `design/DESIGN.md` and `design/tokens.css`. The palette, typefaces, spacing and radius are already decided there. Do not pick new ones.
   Load the `inclusive-design` skill too. It sets the accessibility floor (WCAG 2.2 AA) and the markup for forms, the step trace and announcements. Where the two skills differ on accessibility, `inclusive-design` wins.
2. Import `design/tokens.css` once in the global stylesheet. Components use its variables only, never raw hex or one-off pixel values.
3. Build the one screen. Then check it in the browser and fix the worst three things.

If `design/tokens.css` is missing, stop and ask.

## Tokens

All tokens are CSS custom properties in `design/tokens.css`. The ones used most:

- Page: `--bg`, `--ink`, `--muted`, `--line-strong`, `--field`.
- Dark panels (class `surface`): `--surface`, `--on-surface`, `--on-surface-muted`.
- Accent: `--accent` for fills and for text inside panels, `--on-accent` for text on a fill, `--accent-ink` for orange text on the page.
- Status: `--ok`, `--warn`, `--danger` inside panels; `--ok-ink`, `--warn-ink`, `--danger-ink` on the page.
- Space `--space-1` to `--space-12`, radius `--radius-card`, `--radius-control`, `--radius-pill`.
- Type roles: classes `t-display`, `t-h1`, `t-h2`, `t-h3`, `t-body-lg`, `t-small`, `t-label`.

A new colour or size means adding a token there first, with a contrast of at least 4.5:1 for text (3:1 for borders, icons and focus rings), and a row in `.kiro/skills/inclusive-design/scripts/contrast.mjs`. Run that script; it must pass.

## Thai text

Most content is Thai. Latin-only fonts fall back badly.

- Set `<html lang="th">` so the browser breaks Thai lines at word boundaries.
- Load Inter, IBM Plex Sans Thai and JetBrains Mono (the link tag is in `design/DESIGN.md`). IBM Plex Sans Thai supplies the Thai glyphs that Inter lacks.
- Thai line-heights are set in `tokens.css` and depend on the `lang` attribute. Tight line-height clips tone marks and upper vowels.
- No letter-spacing and no uppercase styling on Thai.
- `overflow-wrap: anywhere` on user text. Thai has no spaces, so long strings overflow.
- Body 18px (`--text-body`), 20px for the AI's reply and the plan, nothing the user must read below 16px.
- Numbers use `font-variant-numeric: tabular-nums`.
- `Intl.DateTimeFormat('th-TH')` prints Buddhist-era years. Choose that or `en-GB` on purpose and stay consistent.
- Ask once which language the interface copy uses. Do not mix languages inside one label.

## Layout

One page, three zones, in reading order: input, AI steps, result.

- Max content width about 1200px. Stack the zones below 768px.
- Reserve space for results so nothing jumps when they arrive.
- The result is the largest thing on the screen once it exists.

## The AI step trace (scored by judges)

Every AI step is a visible row:

- A plain-language name ("Read the photo"), not a function name.
- State: waiting, running, done, failed.
- Elapsed time, from real timestamps.
- Its real output, collapsible, for example the category and severity it extracted. Shown as labelled plain text, not raw JSON. Collapsed output is `inert`.
- Each finished or failed step is announced to screen readers through the page's status or alert region (`inclusive-design` skill).

Rows update as steps really finish. Never animate progress on a timer and never show a result the server did not return.

## States

Every surface that waits on the server has all five:

- **Empty:** says what to do. Offer two example inputs the user can load. Example inputs are fine; example outputs are not.
- **Loading:** step rows show progress, the submit button is `aria-disabled` (not `disabled`, which drops keyboard focus) and its label says it is working.
- **Success.**
- **Error:** what happened and what to do next. No stack traces, no raw JSON, no error codes alone. The user's input is still there.
- **Partial:** if one step failed, show which one, keep the results of the earlier steps, offer a retry.

## Input

- Photo: native file input, no `capture` attribute (it removes the gallery choice). Show a preview with alt text and the file name. Resize in the browser to at most 1600px on the long side, JPEG quality about 0.8, before upload. The hosting platform rejects request bodies over 4.5 MB.
- Text: a real `<label>`, a textarea, a character hint.
- Location: read it from the photo if present, shown and editable. A district picker or text field is always available; a map is an extra, never the only way.
- Empty submit shows an inline message, not an alert box.

## Speed tactics

- React project: Tailwind plus shadcn/ui components (`npx shadcn@latest add button card textarea badge skeleton`). Map shadcn's theme variables to the tokens so it does not look stock.
- Non-React project: plain CSS with the tokens. No CSS framework install mid-session.
- Icons from one set (lucide). Never emoji as icons.
- Do not hand-build dialogs, selects or toasts. Use the library's.
- No animation library. CSS transitions only, and only on state changes the user caused.

## Quality floor

The full accessibility floor is in the `inclusive-design` skill. The short version:

- Works at 375px and 1280px wide, and at 320px (400% zoom) in one column.
- Visible keyboard focus on every control. Never remove the outline; delete box-shadow focus rings from library components.
- Tap targets at least `--target-min` (48px), `--target-gap` (8px) apart.
- Images have alt text. Inputs have visible labels.
- `prefers-reduced-motion` and forced colours respected.
- Buttons say what happens: "Check this report", not "Submit".
- Text sizes through the `t-*` classes (rem), never px in a component.

## Motion

Subtle, and tied to real events. Import `design/motion.css` after `tokens.css`.

### Use what exists

- Timings and curves: the `--dur-*`, `--ease-*`, `--stagger` and `--enter-distance` variables in `design/tokens.css`.
- Ready classes: `design/motion.css`. Import it once, after `tokens.css`.
- Do not write new keyframes or invent durations until you have checked that no class already does the job.

| Class | When |
|---|---|
| `m-enter` | An element appears: a step row, a message, a badge. |
| `m-reveal` | The final result. Once per screen. |
| `m-stagger` | Siblings that arrive together. Set `--i` to 0, 1, 2 on the children. |
| `m-exit` | An element leaves. |
| `m-press` | Every button and clickable row. |
| `m-hover` | Hover feedback on pointer devices. |
| `m-expand` | Open or close a region, such as a step's output. Toggle `data-open`. |
| `m-pulse`, `m-spin` | The step that is running now. |
| `m-check` | A step finishing: the check mark draws itself. |
| `m-shake` | A step failing. Once, on that row. |
| `m-skeleton` | A placeholder while waiting. |
| `m-status` | A badge or row whose colour changes with state. |

### Where motion goes in this app

1. **Submit.** The button presses (`m-press`), then disables. The first step row enters.
2. **Each step starts.** Its row enters (`m-enter`); its indicator pulses or spins.
3. **Each step finishes.** The indicator is replaced by a drawn check (`m-check`), the badge colour cross-fades (`m-status`), and the output opens (`m-expand`).
4. **A step fails.** The row shakes once (`m-shake`) and shows an icon and a message.
5. **The result arrives.** It is the only `m-reveal` on the screen. Supporting items below it use `m-stagger`.
6. **Second run.** The old result exits (`m-exit`) before the new steps begin.

Every one of these is driven by a real event from the server. Never run a step animation on a timer.

### The five rules that matter most

- Press 100ms, hover and colour 150ms, enter and expand 250ms, the result reveal 400ms. Nothing longer.
- Everything eases out. Never ease-in, never `transition: all`.
- Only `opacity` and `transform`. For height use `m-expand`.
- Hover changes colour or border, never position. Text the user is reading never moves.
- If removing an animation loses no information, remove it.

For anything these classes do not cover, read `references/motion.md` before writing keyframes.

## Do not ship

- Purple or blue gradient backgrounds as decoration.
- Cards nested in cards, or everything centred.
- Lorem ipsum, invented statistics, fake avatars or testimonials.
- A hero section. This is a tool; the first screen is the tool.

## Self-check before saying the screen is done

1. Open it at 1280px and 375px. Take a screenshot if a browser tool is available. Run the automated block in `inclusive-design/references/testing.md`.
2. Run one real input and watch every state appear.
3. Remove one decoration that does not carry information.

## Composition and copy

- One element on the screen is the memorable one: the result. Everything around it stays quiet.
- Structure carries meaning. Number things only when they are a real sequence; the AI steps are, a list of features is not.
- Keep lines of reading text under about 80 characters.
- Name things the way the user would, not the way the system is built: "your report", not "payload".
- A button says exactly what happens, and the same word follows the action through the flow: "Check this report", then "Checking", then "Checked".
- An error says what went wrong and what to do next. It does not apologise and is never vague.
- An empty screen is an invitation: say what to do first.
- Sentence case, plain verbs, no filler.

## References

Read only what the task needs.

| When | Read |
|---|---|
| Any animation the `m-*` classes do not cover, or a question about timing, easing or performance | `references/motion.md` |
| Deciding whether something should animate at all, motion the user can interrupt, springs, gestures | `references/animate/GUIDE.md`, then `references/animate/RECIPES.md` |

About the third-party `animate` guide:

- The project's tokens and `m-*` classes replace its curves and durations.
- In `animate/GUIDE.md`, skip the "Initial Response" section, and do not look for the sibling skills it names (`pick-ui-library`, `choreograph`, `review-animations`, `improve-animations`). For components use the library named above; for group entrances use `m-stagger`.
