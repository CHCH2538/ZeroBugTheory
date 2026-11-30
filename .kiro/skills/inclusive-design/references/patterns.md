# Patterns for Bangkok Flow

Concrete markup and behaviour for each part of the chat page. React 19, Next.js 16, the tokens in `design/tokens.css`. Native HTML first: a native element beats ARIA, and no ARIA beats wrong ARIA. Thai strings below are examples of tone and length; write the real copy with the `ui` skill.

## Page frame

```tsx
// layout.tsx: <html lang="th"> is already set. Keep it.
export const metadata: Metadata = {
  title: "Bangkok Flow: บอกเรื่องที่เกิดขึ้น แล้วรู้ว่าต้องไปที่ไหน เตรียมอะไร", // unique, says what it does (SC 2.4.2)
};
// Never export a viewport with maximumScale or userScalable: false. People zoom (SC 1.4.4).
```

```tsx
<main>
  <h1>…</h1>
  <p>One sentence: what to tell it and what you get back.</p>   {/* HAX G1 */}
  <HomeButtons />            {/* until the first message, and again as the F10 fallback */}
  <Conversation />           {/* h2 zone: the messages */}
  <Plan />                   {/* h2 zone: "แผนของคุณ", the Result_Heading */}
  <StepTrace />              {/* h2 zone: the five AI steps */}
  <MessageBox />
  <p role="status" className="sr-only">{status}</p>
  <div role="alert">{emergency}</div>
</main>
<footer>เว็บนี้ไม่ใช่เว็บราชการ และไม่รับแจ้งความ … ข้อมูลตรวจล่าสุด 25 พ.ย. 2569</footer>
```

- DOM order = visual order at every width. Never reorder with CSS `order` or `row-reverse` (SC 1.3.2, 2.4.3).
- Latin-only phrases inside Thai, such as a Latin abbreviation or an English sentence, get `lang="en"` so screen readers switch voice (SC 3.1.2). Brand names like LINE and Google Maps can stay as they are.
- Use Tailwind's `sr-only` for text meant only for screen readers. Never `display: none` for that.

## Home buttons (A3, and the F10 fallback)

```tsx
<nav aria-labelledby="start-h">
  <h2 id="start-h">เลือกเรื่องที่เกิดขึ้น</h2>
  <ul>
    <li><button type="button" className="…full width, t-body-lg, min-h-[var(--target-min)]"><WalletIcon aria-hidden /> ของหาย หรือถูกขโมย</button></li>
    <li><button …><IdCardIcon aria-hidden /> บัตรประชาชนหาย</button></li>
    <li><button …><BanknoteIcon aria-hidden /> ถูกหลอกโอนเงิน</button></li>
    <li><button …><MicIcon aria-hidden /> พูดเล่าเรื่อง</button></li>
  </ul>
</nav>
```

- Real buttons, full width on a phone, icon + words, `--target-gap` apart.
- When shown as the F10 fallback (AI timed out or failed), say why above them in one plain sentence: "ระบบตอบช้า เลือกเรื่องจากปุ่มด้านล่างได้เลย". Do not show them silently.
- A service picked here shows the catalog checklist directly. The step panel marks the AI step as failed or skipped; nothing pretends to be AI output.

## The conversation (A5)

```tsx
<section aria-labelledby="chat-h">
  <h2 id="chat-h" className="sr-only">บทสนทนา</h2>
  <ol>
    <li><span className="sr-only">คุณ: </span>กระเป๋าตังค์หายแถวสยาม…</li>
    <li><span className="sr-only">ผู้ช่วย: </span>หายเองหรือคิดว่าถูกขโมย?</li>
  </ol>
</section>
```

- A plain `<ol>`, not a live region. Announcements go through the one status region (SC 4.1.3), so nothing is read twice.
- **Each AI reply sets one short line in the status region**: the question text, "ได้แผนแล้ว มี 2 ขั้น", or "ยังไม่รองรับเรื่องนี้ โทร 1111 ได้". Never the whole card. A checklist read aloud on arrival cannot be stopped and buries the next action.
- Each turn names its speaker with visually hidden text ("คุณ:", "ผู้ช่วย:"). Visual bubbles alone do not say who spoke.
- Never remove old messages while the user is in the conversation. It is their memory (COGA objective 6).
- Do not auto-scroll if the user has scrolled up to read. Scroll to new content only when they were already at the bottom, and never scroll text they are reading.

### Waiting, errors, emergencies

| Event | Where | Message | Focus |
|---|---|---|---|
| Message sent, AI working | `role="status"` | "กำลังคิด…" | stays on the message box |
| A step finishes | `role="status"` | nothing per step (the trace shows it); the reply line covers it | stays |
| A step fails | `role="alert"` | "ขั้น … ไม่สำเร็จ" plus what happens next | stays |
| AI asks a question | `role="status"` | the question | first answer option |
| Plan ready | `role="status"` | "ได้แผนแล้ว มี N ขั้น" | the plan zone's `<h2>`, the Result_Heading (`tabIndex={-1}`) |
| Unsupported | `role="status"` | "ยังไม่รองรับเรื่องนี้ …" plus hotline | stays |
| AI failed or 15 s timeout | `role="status"` | "ระบบตอบช้า เลือกเรื่องจากปุ่มได้เลย" | first home button |
| Send failed (network) | `role="status"` | "ส่งไม่สำเร็จ ข้อความยังอยู่ ลองส่งอีกครั้ง" | stays on the message box |
| Emergency | `role="alert"` | "ถ้าอยู่ในอันตราย โทร 191 ตอนนี้" | the "โทร 191" link |
| Listening (A1) | `role="status"` | "กำลังฟัง… กดอีกครั้งเพื่อหยุด" | stays on the mic button |

- Focus moves once per AI reply, to the thing the user now needs. It does not move on status messages.
- The status and alert regions exist and are empty from first render; text appearing inside an existing region is announced reliably, a new element that appears already filled often is not.
- The emergency card renders first in the conversation and stops the flow (F9). Its call links are big, visible, and the first thing in tab order inside it.

## The message box

```tsx
<form onSubmit={send}>
  <label htmlFor="msg">เล่าเรื่องที่เกิดขึ้น</label>
  <p id="msg-hint" className="t-small">พิมพ์หรือกดพูด ไม่เกิน 500 ตัวอักษร</p>
  <textarea id="msg" aria-describedby="msg-hint" maxLength={500} rows={2} />
  <MicButton />
  <button type="submit" aria-disabled={waiting} onClick={(e) => { if (waiting) e.preventDefault(); }}>
    <SendIcon aria-hidden /> ส่ง
  </button>
</form>
```

- A visible label and a hint that stays. Placeholder is never the label (SC 3.3.2).
- **Enter sends, Shift+Enter makes a new line** on keyboards; on touch keyboards the Enter key inserts a line and the visible send button sends. Say so in the hint only if it causes confusion in testing.
- Send uses `aria-disabled` while waiting, not `disabled`: `disabled` drops keyboard focus to `<body>`.
- **Clear the box only after the server accepted the message.** On any failure the text stays (SC 3.3.7, universal design 5).
- An empty send shows an inline message under the box, not an alert.
- **Sticky only when there is room.** Fix the box to the bottom only on tall viewports (`@media (min-height: 500px)`); at 200% zoom and in landscape it scrolls with the page. Add `scroll-padding-bottom` equal to its height so focused controls are never hidden behind it (SC 2.4.11).

## Speech input (A1)

```tsx
// SpeechRecognition is not in TypeScript's DOM types. Declare the few members used, in this component file.
const Recognition = typeof window !== "undefined" && (window.SpeechRecognition ?? window.webkitSpeechRecognition);
if (!Recognition) return null;   // hide only when the browser has no API at all
```

```tsx
<button type="button" aria-pressed={listening} onClick={toggle}>
  <MicIcon aria-hidden /> {listening ? "หยุดฟัง" : "พูดแทนพิมพ์"}
</button>
```

- `lang = "th-TH"`. Show interim text in the message box as it arrives; the user edits and presses send. **Never send automatically.**
- **Privacy before first use:** one visible line next to the button, shown before the first press: "เสียงจะถูกส่งไปแปลงเป็นข้อความที่บริการของเบราว์เซอร์" (on Chrome, recognition runs on a server). Do not hide this in a tooltip.
- Handle `onerror` in words, through the status region:
  - `not-allowed` or `service-not-allowed`: "ยังไม่ได้อนุญาตไมโครโฟน พิมพ์แทนได้"
  - `no-speech`: "ไม่ได้ยินเสียง ลองกดแล้วพูดอีกครั้ง"
  - `audio-capture`: "ไม่พบไมโครโฟน"
  - `network`: "แปลงเสียงไม่ได้ตอนนี้ พิมพ์แทนได้"
- Stop listening when the user presses again, sends, or leaves the page. No auto-restart loop.
- The big "พูดเล่าเรื่อง" home button focuses the message box and starts listening, the same code path.

## Answer options (F1)

```tsx
<fieldset>
  <legend>หายเองหรือคิดว่าถูกขโมย?</legend>
  <ul><li><button type="button">หายเอง</button></li><li><button type="button">ถูกขโมย</button></li></ul>
</fieldset>
<p className="t-small">หรือพิมพ์ตอบในช่องด้านล่างก็ได้</p>
```

- Real buttons, full width on a phone, 48px, gaps between. Focus goes to the first one when the question arrives.
- After an answer, the chosen option stays visible as the user's message in the log; the buttons of an old question are removed or made inert so they cannot be pressed twice by mistake.
- Typing an answer instead always works (universal design 2).

## Plan card (F3, F4, A2)

```tsx
<h2 id="plan-h" tabIndex={-1}>แผนของคุณ</h2>                 {/* Result_Heading: focus lands here once */}
<article aria-labelledby="plan-1-h" className="surface">
  <h3 id="plan-1-h">ขั้นที่ 1 จาก 2: แจ้งความที่สถานีตำรวจ</h3>
  <p>…the AI's plain-language summary…</p>
  <ReadAloudButton text={spokenText} />
  <h4>เตรียมเอกสาร</h4>
  <ul>
    <li><label className="min-h-[var(--target-min)] flex gap-…"><input type="checkbox" /> บัตรประชาชน (ถ้ายังมี)</label></li>
  </ul>
  <p>ค่าธรรมเนียม 100 บาท · ทำภายใน 60 วัน</p>
  <p><a href="…">ที่มา: กรมการปกครอง</a> (ตรวจ 25 พ.ย. 2569)</p>
</article>
```

- One `<article>` per service, heading "ขั้นที่ N จาก M: …" so the sequence is clear without seeing the layout.
- Checklist items are native checkboxes wrapped in their `<label>`, so the whole 48px row toggles. No custom tick icons without a real input.
- Fees, deadlines and documents come straight from the catalog (F3). Units in words.
- Source links name the source; "ที่มา" plus agency name and check date. Never "คลิกที่นี่" (SC 2.4.4).
- **Urgent card (D2):** a dark panel with a 4px `--accent` border, a warning icon and the word "ด่วน" in the heading: `<h3>ด่วน: ทำ 3 อย่างนี้ตอนนี้</h3>`. Steps in an `<ol>`, each with its call or link.
- "ไม่ต้องเดินทาง ประหยัด 1 เที่ยว": show the formula next to the saving (distance ÷ 19.1 กม./ชม.), as text.

## Read aloud (A2)

```tsx
const [thai, setThai] = useState<SpeechSynthesisVoice | null>(null);
useEffect(() => {
  const pick = () => setThai(speechSynthesis.getVoices().find((v) => v.lang.startsWith("th")) ?? null);
  pick();
  speechSynthesis.addEventListener("voiceschanged", pick);   // Chrome loads voices late
  return () => speechSynthesis.removeEventListener("voiceschanged", pick);
}, []);
if (!thai) return null;
```

- A button with a visible word: "อ่านออกเสียง", then "หยุดอ่าน" while speaking (`aria-pressed`). It never starts on its own.
- Cancel any speech when a new reply arrives, when another card's button is pressed, and on unmount.
- **The spoken text is built in post-process on the server**, not by reading the DOM:
  - Hotlines digit by digit with spaces: "1 4 4 1", "1 9 1". Otherwise the voice reads "หนึ่งพันสี่ร้อยสี่สิบเอ็ด".
  - Units in words: "กิโลเมตร", "บาท", "นาที". No "กม." or "฿".
  - The checklist as numbered sentences, in the same order as on screen.
- Screen reader users have their own reader; this button is for people who can see some but read slowly. It does not replace correct markup.

## Nearest office (F5) and location

```tsx
<button type="button"><LocateIcon aria-hidden /> ใช้ตำแหน่งปัจจุบัน</button>
<label htmlFor="district">หรือเลือกเขต</label>
<select id="district">…</select>
```

- Ask for GPS only after the user presses the button. If refused, unavailable or timed out, say so in words in the status region and move focus to the district select.
- The district select is always on screen; GPS is a shortcut, not a gate.
- The demo-location button is a real button labelled "ตำแหน่งจำลอง (สำหรับสาธิต)", and any office list produced from it shows the same words.
- Each office: name as a heading or strong text, distance in words ("1.2 กิโลเมตร"), opening hours as text, phone as a call link, a navigate link.
- Police stations carry the badge "โทรยืนยันว่ารับผิดชอบพื้นที่นี้" with an info icon and the word, not a coloured dot.

## Call, navigate, share (F6, F8, deaf users)

```tsx
<a href="tel:1441"><PhoneIcon aria-hidden /> โทร 1441</a>
<a href="…online report URL from catalog…">แจ้งความออนไลน์ (ไม่ต้องโทร)</a>
<a href={mapsUrl}><NavigationIcon aria-hidden /> นำทางด้วย Google Maps</a>
<a href={lineShareUrl}><ShareIcon aria-hidden /> ส่งให้ลูกหลานทาง LINE</a>
```

- Every number is visible text inside a `tel:` link, so it can be read, copied, or dialled from another phone.
- **Every voice-only route gets a non-voice route next to it** when the catalog has one: the online police report, the bank's app, TTRS. Only channels in the Catalog with a source and `last_verified`. TTRS has been suspended before for lack of funds; check it on the day and leave it out if unverified.
- Links that leave the site or open another app say so in their words ("นำทางด้วย Google Maps", "ทาง LINE"). Do not use `target="_blank"` without saying "เปิดหน้าใหม่".
- The LINE share text is plain Thai, readable without the app: the steps, the office name and phone, the navigate link. Built in post-process, cut to fit the URL.
- These are links (`<a href>`), not buttons, because they go somewhere.

## The AI step panel (scored)

```tsx
<section aria-labelledby="steps-h">
  <h2 id="steps-h">ขั้นตอนของ AI</h2>
  <ol>
    <li>
      <h3>เตรียมข้อความ</h3>
      <span className="m-status"><CheckIcon aria-hidden /> เสร็จแล้ว</span> <span className="t-label" lang="en">0.1 s</span>
      <button type="button" aria-expanded={open} aria-controls="step-1-out">ดูผลของขั้นนี้</button>
      <div className="m-expand" data-open={open}><div id="step-1-out" inert={!open}>ปิดบังเลขบัญชี 1 รายการ</div></div>
    </li>
  </ol>
</section>
```

- Five rows in an `<ol>`, each with an `<h3>`, a state as icon + word, real `ms`, and a disclosure button with `aria-expanded` (spec Requirement 17).
- **Collapsed output is `inert`.** `m-expand` squashes it to zero height but it would still be read and focusable without `inert`.
- Give the expanded content a few px of padding: `m-expand` clips overflow, and focus rings with it.
- Real timings and real outputs only, as labelled text, not raw JSON. Progress never runs on a timer.

## Text, zoom and reflow

- Body 18px, reply 20px, hints 16px, through the `t-*` classes (`rem`). No px font sizes in components.
- No fixed `height` on anything with text; use `min-height` (SC 1.4.12).
- One column at 320 CSS px with no horizontal scroll (SC 1.4.10). Long Thai strings use `overflow-wrap: anywhere`.
- Do not lock orientation (SC 1.3.4).

## Focus

- `tokens.css` gives every element a 2px `:focus-visible` outline. Never remove it. Delete `outline-none` and box-shadow `ring-*` focus styles from library components.
- No positive `tabIndex`. `tabIndex={-1}` only on a heading you move focus to.
- No `onClick` on a `<div>`, `<span>` or `<li>`.

## Pointer and touch

- Every target at least `--target-min` (48px) in both directions, `--target-gap` (8px) apart (SC 2.5.8 needs 24px).
- No swipe, drag or long-press. Actions fire on click (SC 2.5.2, 2.5.7).
- The accessible name contains the visible words (SC 2.5.3). No icon-only buttons.

## Colour and forced colours

- Contrast is checked by `scripts/contrast.mjs`. Add a row for every new pairing.
- Forced colours: `.surface` gets a system border (in `tokens.css`). The urgent card's orange border becomes the system colour, so its icon and "ด่วน" carry the meaning. Check in Chrome DevTools, "Emulate CSS forced-colors".

## Motion

- Reduced motion: movement goes, fades stay; the spinner stops. Already in `tokens.css` and `motion.css`.
- New messages may fade in (`m-enter`). Nothing moves on its own otherwise. No typing-dots animation that loops for more than the wait.

## Copy, including the AI's words (A6)

The model's text and the post-processed text are interface copy. The system prompt asks for:

- Short sentences, one idea each, common words. Official terms explained once in brackets: "แจ้งความ (ให้ตำรวจบันทึกเรื่องไว้เป็นหลักฐาน)".
- Units in words, ranges as "X ถึง Y", money as "100 บาท".
- What to do first, then next. The order comes from the plan step, the facts from the catalog.
- Polite, calm and neutral. The user may have just been robbed or scammed: no blame ("ไม่น่าโอนเลย"), no jokes.
- Requests made for someone else ("บัตรยายหาย") are understood as such. Whether a relative can do the task for the owner is said only if the catalog says it.
- Nothing about the person: no guesses about age, gender, ethnicity, disability or income from the message or how it is written (HAX G6).
- Dialect, typos, Thai and English mixed are normal and do not change the service picked.
- When unsure, ask (at most 2 questions) or say it is not supported, with 1111 or 1555. Never a confident guess (HAX G10).
