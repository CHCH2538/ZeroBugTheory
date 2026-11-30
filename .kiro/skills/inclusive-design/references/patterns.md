# Patterns for this app

Concrete markup and behaviour for each part of the one screen. React 19, Next.js 16, the tokens in `design/tokens.css`. Native HTML first: a native element beats ARIA, and no ARIA beats wrong ARIA.

## Page frame

```tsx
// layout.tsx: <html lang="th"> is already set. Keep it.
export const metadata: Metadata = {
  title: "แจ้งปัญหาในเมือง: ตรวจรายงานด้วย AI", // unique, says what the page does (SC 2.4.2)
};
// Never export a viewport with maximumScale or userScalable: false. People zoom (SC 1.4.4).
```

```tsx
// page.tsx: one h1, one h2 per zone, zones in reading order (SC 1.3.1, 1.3.2, 2.4.6)
<main>
  <h1>…</h1>
  <p>One sentence: what this does and what you get back.</p>       {/* HAX G1 */}
  <section aria-labelledby="input-h"><h2 id="input-h">…</h2>…</section>
  <section aria-labelledby="steps-h"><h2 id="steps-h">…</h2>…</section>
  <section aria-labelledby="result-h"><h2 id="result-h" tabIndex={-1}>…</h2>…</section>
</main>
```

- DOM order = visual order at every width. Never reorder with CSS `order` or `flex-direction: row-reverse` (SC 1.3.2, 2.4.3).
- Latin-only text inside Thai gets `lang="en"` (ticket IDs, model names, "AI" alone is fine) so screen readers switch voice (SC 3.1.2).
- A skip link is not needed: the input is the first thing in `<main>`.

## The input form

```tsx
<form onSubmit={onSubmit} noValidate aria-describedby={formError ? "form-error" : undefined}>
  <label htmlFor="photo">รูปถ่ายปัญหา</label>
  <p id="photo-hint" className="t-small">ถ่ายใหม่หรือเลือกจากเครื่องก็ได้ ไม่เกิน …</p>
  <input id="photo" type="file" accept="image/*" aria-describedby="photo-hint" />

  <label htmlFor="text">เล่าปัญหา</label>
  <p id="text-hint" className="t-small">…</p>
  <textarea id="text" aria-describedby={textError ? "text-hint text-error" : "text-hint"}
            aria-invalid={textError ? true : undefined} maxLength={…} />
  {textError && <p id="text-error" className="text-danger-ink"><AlertIcon aria-hidden /> {textError}</p>}
</form>
```

- Every field: a visible `<label>` above it, a hint that stays visible. Placeholder is never the label or the only hint (SC 1.3.1, 3.3.2; COGA 4.5.6).
- **File input:** native `<input type="file">`. Do not set `capture`: it forces the camera and removes the choice of an existing photo (universal design 2). Phones already offer camera or gallery.
- A styled "choose photo" button must stay a real `<label htmlFor>` or `<button>` that opens the native input. Do not hide the input with `display: none` if it is the only control; use a visually hidden class so it keeps focus.
- **Drag and drop** may be added, never as the only way (SC 2.5.7).
- **Preview:** `<img alt="รูปที่คุณเลือก">` plus the file name as text, and a "remove photo" button with a visible word. The alt describes its role; the AI's own description of the photo appears in the step trace, which lets a blind user check what was understood.
- **Character hint:** "เหลือ 120 ตัวอักษร". Update the visible text only; do not make it a live region (it would speak on every keystroke).
- **Location:** a native `<select>` of districts, or a text field, is the primary control. A map may be added as an extra, never the only way; map pins that need dragging fail SC 2.5.7. If the location was read from the photo, say so and keep it editable (universal design 1c, privacy).
- **Example inputs:** real `<button type="button">` elements that fill the fields. Say what was filled ("ใส่ตัวอย่างแล้ว") through the status region.
- Mark required fields with the word, not only an asterisk. Use `required` only if the browser's own message is acceptable; otherwise `aria-required="true"` plus your own message.

### Validation and errors

- Validate on submit, not on every keystroke. Do not show an error before the user has finished (COGA 4.5.4).
- On a failed submit: show each error under its field, set `aria-invalid`, link it with `aria-describedby`, and move focus to the first invalid field (SC 3.3.1, 3.3.3).
- The message says what is wrong and what to do: "ใส่รูปหรือข้อความอย่างน้อยหนึ่งอย่าง", not "ข้อมูลไม่ถูกต้อง".
- **Never clear the user's input** on an error, a failed step or a retry (SC 3.3.7, universal design 5).
- No `alert()`, no toast for errors. Errors stay on the page until fixed.

## Submit button while running

```tsx
<button type="submit" aria-disabled={running} onClick={(e) => { if (running) e.preventDefault(); }}
        className="m-press …">
  {running ? "กำลังตรวจ…" : "ตรวจรายงานนี้"}
</button>
```

- Use `aria-disabled`, not `disabled`, while the run is in progress. A `disabled` button drops keyboard focus to `<body>` and screen reader users lose their place.
- The label changes with the state and keeps the same verb ("ตรวจ…"). That change is visible; the status region announces it too.

## The step trace

```tsx
<ol aria-labelledby="steps-h">
  <li>
    <span className="t-label" lang="en">01</span>
    <h3>อ่านรูปถ่าย</h3>
    <span className="m-status …"><CheckIcon aria-hidden /> เสร็จแล้ว</span>
    <span className="t-label" lang="en">1.2 s</span>
    <button type="button" aria-expanded={open} aria-controls="step-1-out">ดูผลของขั้นนี้</button>
    <div className="m-expand" data-open={open}>
      <div id="step-1-out" inert={!open}>…real output as plain text…</div>
    </div>
  </li>
</ol>
```

- An ordered list: the steps are a real sequence. Each step name is a heading so screen reader users can jump between steps.
- Status is an icon + a word + colour, never colour alone (SC 1.4.1). Icons are `aria-hidden`; the word carries the meaning.
- **Collapsed output must be `inert`.** `m-expand` hides content by squashing it to zero height, but without `inert` it is still read aloud and still in the tab order. `inert={!open}` fixes both and keeps the animation.
- Give the expanded content a few px of padding: `m-expand` clips overflow, which also clips focus rings at the edge.
- The disclosure button's name says what it does ("ดูผลของขั้นนี้" / "ซ่อนผล"), with `aria-expanded` for the state.
- Long output (JSON-like data) is shown as labelled pairs ("ประเภท: ถนนชำรุด"), not raw JSON. Raw JSON is unreadable aloud.

## Announcing what happens (SC 4.1.3)

One polite status region, rendered empty on first load and always present. Content changes inside it are announced; an element that appears already filled often is not.

```tsx
<p role="status" className="sr-only">{announcement}</p>
```

Set `announcement` to a short sentence at these moments only:

| Event | Announce |
|---|---|
| Run starts | "เริ่มตรวจแล้ว มี 3 ขั้น" |
| A step finishes | "ขั้นที่ 1 จาก 3 อ่านรูปถ่าย เสร็จแล้ว" |
| A step fails | Use the alert region below instead |
| Result ready | "ผลพร้อมแล้ว" then move focus to the result heading |
| Example loaded | "ใส่ตัวอย่างแล้ว" |

- Do not make the whole trace or the whole result `aria-live`: every change in it would be read and the user cannot stop it.
- Failures go in a separate `<p role="alert">`, also present from the start. Use it only for a failed step or a failed run.
- **Focus moves once**, when the result arrives, to the result heading (`tabIndex={-1}`, `ref.current?.focus()`). The user asked for it and was waiting. Do not move focus as each step finishes.
- Use Tailwind's `sr-only` class for visually hidden text. Never `display: none` or `hidden` for text meant for screen readers.
- Timings in the trace are real; never announce progress on a timer.

## The result

- Plain text, never `dangerouslySetInnerHTML` (security floor, and markup from a model breaks reading order).
- The key number is text, not only a chart or a coloured bar. If a visual is added, the same fact is in text next to it (SC 1.1.1).
- Say the basis: "จากเรื่องที่คล้ายกัน 14 เรื่อง" (HAX G2). The number comes from code.
- "Unknown" is shown as words that say what the user can do, not a blank or a dash (HAX G10).
- Ranges as words: "3 ถึง 5 วัน". Screen readers read a dash or tilde differently from one another, and symbols slow down readers with dyslexia (COGA 4.4.6).

## Text, zoom and reflow

- Type sizes are `rem` in `tokens.css`, so the user's browser text-size setting works. Do not write font sizes in `px` in components.
- No fixed `height` on anything containing text; use `min-height`. Users may increase line height and letter spacing (SC 1.4.12).
- Works at 320 CSS px wide with no horizontal scroll (equals 1280px at 400% zoom, SC 1.4.10). Long Thai strings use `overflow-wrap: anywhere`.
- Do not lock orientation (SC 1.3.4).
- No sticky header or footer that can cover a focused control (SC 2.4.11). If one is added, set `scroll-padding-top` and `scroll-padding-bottom` to its height.

## Focus

- `tokens.css` gives every element a 2px `:focus-visible` outline (on the page: `--ink`; in panels: `--accent`). It meets SC 2.4.7 and the AAA SC 2.4.13.
- **Never remove outlines.** No `outline-none`, `outline: none` or `outline: 0`. If a library component (shadcn) ships `outline-none` plus a `ring-*` focus style, delete both: box-shadow rings disappear in forced-colours mode. If a component must hide the native outline, use Tailwind's `outline-hidden`, which keeps an outline in forced-colours mode.
- No positive `tabIndex`. `tabIndex={-1}` only on a heading you move focus to.
- Every interactive element is a `<button>`, `<a href>`, `<input>`, `<select>` or `<textarea>`. No `onClick` on a `<div>` or `<span>`.

## Pointer and touch

- Targets at least 44 by 44 px, with at least 8px between neighbours (SC 2.5.8 needs 24px; 44px covers tremor and thumbs).
- Actions fire on click/up, not on pointer down, so a slip can be cancelled by moving away (SC 2.5.2).
- The accessible name contains the visible words, so voice control users can say what they see (SC 2.5.3). An `aria-label` on a button with visible text is usually wrong; delete it.
- Icon-only buttons are avoided. If one is unavoidable, it gets an `aria-label` in Thai.

## Colour and forced colours

- Contrast is checked by `scripts/contrast.mjs`. Add a row there for every new pairing.
- Windows contrast themes (forced colours) replace author colours and remove box shadows and background images. `tokens.css` adds a border to `.surface` in that mode so dark panels keep their edge. Check new components in Chrome DevTools, Rendering, "Emulate CSS media feature forced-colors".
- Do not use `forced-color-adjust: none` except on a logo.

## Motion

- Under `prefers-reduced-motion`, movement goes and fades stay. `tokens.css` and `motion.css` already do this, including stopping the spinner. Nothing may depend on an animation finishing.
- Nothing flashes more than three times a second (SC 2.3.1). `m-pulse` is a slow opacity change and is fine.
- No content moves on its own. The only motion follows an action the user took or a real server event.

## Copy, including the AI's words

The model's output is interface copy. The prompt for any text the user reads asks for:

- Thai the resident would use, short sentences, one idea each, common words.
- No jargon, no internal category codes; if a category name is technical, add a plain description.
- Numbers with units, ranges as "X ถึง Y".
- What happens next, or what the user can do.
- Polite and neutral tone. No blame (HAX G5).
- Nothing about the person: no guesses about age, gender, ethnicity, disability or income from the photo or the writing style (HAX G6). Describe the problem only.
- Accept dialect, typos, Thai and English mixed, and non-Thai input. Never lower severity or priority because of how something is written.

Interface copy rules (sentence case, verb-first buttons, errors that say what to do) are in the `ui` skill.
