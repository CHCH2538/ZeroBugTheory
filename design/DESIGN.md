# Design direction

Visual direction for the app. Adapted from the "Quantum Systems" DESIGN.md (a Neuform featured template by Meng To). The token values live in [tokens.css](tokens.css); this file says how to use them.

The source file describes a landing page and points to an HTML reference that is not in this repo. Only its token values are used here. Its hero, section rhythm and WebGL background are not reproduced.

## Who this is designed for (Inclusive Design challenge)

The event's Inclusive Design challenge is scored under UX / Design (10 points). The solution must work for people who are usually left out of technology: for example disabled people, older people, colour-blind people, people who are not confident with technology, or people with language limitations. The team defines the group, but the pitch deck must say **who** it is designed for and **how**, with reasons.

Every screen decision traces back to a row in this table. If a decision serves nobody here, question it. If a row has no feature, it is not claimed in the pitch.

### Our groups

Main user: an older Bangkok resident who is not confident with apps and finds typing Thai hard. Designing for her covers most of the rows below at once.

| Group (the challenge's words) | Who exactly | Why today's services shut them out | What we built (spec ID) | Reason | Judges see it in |
|---|---|---|---|---|---|
| ผู้สูงอายุ | Residents aged 60+, low vision, slow typing, tremor | Small text, dense official pages, many steps to remember, wrong office visited | 18px text, 48px buttons with gaps, 3 big service buttons, one plan in order | Over 20% of Thais are 60+ in 2025 ([UNFPA](https://thailand.unfpa.org/en/UNFPA-Thailand-Policy-Brief-English)); the spec cites the same for Bangkok ([กรุงเทพธุรกิจ](https://www.bangkokbiznews.com/social/1022359)). 12.6% of Thais aged 50+ have moderate vision loss ([RAAB Thailand, PLOS One 2014](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0114245)) | D4 |
| ผู้พิการ: ตาบอด / สายตาเลือนราง | Screen reader users (VoiceOver, TalkBack), people who zoom | Updates appear silently, unlabelled buttons, layouts break when zoomed | Native controls with labels, each reply announced in one line, focus moves to what they need, works at 400% zoom | About 4.2 million Thais have a disability, about half registered ([ILO, via UNESCAP](https://www.unescap.org/sites/default/d8files/event-documents/Session%202_Kenichi%20Hirose,%20ILO.pdf)) | D1 with VoiceOver (a short clip) |
| ผู้พิการ: หูหนวก / พูดไม่ได้ | Deaf and speech-impaired residents | The fix for fraud and emergencies is "call a hotline" | A non-voice channel next to every phone number (online police report; TTRS only if verified), the whole plan readable as text | TTRS has been suspended before for lack of funds ([อมรินทร์ทีวี](https://www.amarintv.com/spotlight/sustainability/517820)), so it is checked, not assumed | D2 urgent card |
| คนตาบอดสี | Red-green colour-blind residents | "Urgent" and "error" shown only as red or orange | Every state is an icon + a word + colour; urgent card has a border, an icon and "ด่วน" | About 7% of Thais are colour-blind (Royal College of Ophthalmologists of Thailand, via [MGR Online, 2009](https://social-mgr.mgronline.com/general/detail/9520000008936)) | D2 card shown in Chrome's colour-blind emulation, side by side |
| ผู้ที่ใช้เทคโนโลยีไม่คล่อง / ไม่มีมือถือ | People who can't install apps, make accounts, or finish alone; people whose phone was just stolen | App installs, logins, OTPs, forms | A web page: no install, no login. One sentence or one button starts it. "ส่งให้ลูกหลาน" via LINE so family can act for them (F8). Call a real person: 1555 | A person whose phone was stolen (D1) may be on someone else's phone: nothing is tied to an account | D4 ending, D1 |
| ผู้ที่มีข้อจำกัดด้านภาษา | Residents who read or write Thai with difficulty, speak a regional dialect, have Thai as a second language, or don't know official terms | Official jargon, long text, search needs the exact service name | Speak instead of type, read aloud, plain Thai with official terms explained in brackets, icon + word buttons, the AI accepts dialect, typos and mixed Thai-English and treats them the same | A plan nobody can read is no plan; speech and plain language remove the reading and typing barrier without a separate version | D4 (spoken), plus one typo-heavy sentence live |

### How: the rules behind the table

1. **One page for everyone.** No separate accessible version, no overlay widget.
2. **Every task at least two ways:** type or tap a topic card; tap or type an answer; GPS, district list or demo location; call or write; do it yourself or send it to family.
3. **Never colour alone:** icon + word + colour on every state.
4. **Plain Thai,** including the AI's own words.
5. **Nothing lost:** typed text kept after any failure; speech never sent until the user presses send.
6. **The floor is checked:** WCAG 2.2 AA, contrast script, lint, keyboard, VoiceOver, zoom, colour-blind emulation (see the `inclusive-design` skill).

### Not covered in MVP1 (say so in the pitch, under Roadmap)

- Voice: speak instead of type (A1) and read aloud (A2) were cut on 30 November. Who it affects: older residents who find typing Thai hard, blind users who prefer listening, and residents who read Thai with difficulty. Typing, the topic cards and the screen reader path remain.

- Replies in languages other than Thai. The catalog is Thai; machine-translating official requirements on the fly risks wrong facts.
- Sign-language video for common services.
- Step-free access (ramps, lifts, accessible parking) of each office in the catalog.

### The pitch slide

One of the 8 content slides. Title: **ออกแบบมาเพื่อใคร และอย่างไร**.

- Left: the main user in one line ("ยายที่บัตรประชาชนหาย พิมพ์ไม่คล่อง ไม่รู้ต้องไปที่ไหน"), and the group list with one number each from the table, sources in small text.
- Right: three moments from the demo, as screenshots: the three big topic cards, the urgent card normal and in colour-blind emulation, the "ส่งให้ลูกหลาน" LINE message.
- Bottom line: "ทุกงานทำได้อย่างน้อย 2 ทาง: พิมพ์หรือกดเลือกเรื่อง โทรหรือเขียน ทำเองหรือส่งให้ลูกหลาน".

Rules for the slide:

- Claim only what the demo shows and the verify report passed. Say "ตรวจตาม WCAG 2.2 AA" only if the accessibility checks passed; otherwise name the checks that did.
- Every number has its source on the slide.
- No photos of disabled or older people as decoration. Show the product doing the thing.
- Open the demo with D4 if time allows: it shows the main user first.

## The look in one paragraph

A chat app called ที่เดียว. A warm cream page, white cards with beige edges, and one dark teal-green accent for the main action. The user's words sit in a pale green bubble on the right; each reply is a full-width white card with its AI step trace below it. Text size is the user's choice (A- / A / A+, 18, 20 or 24px body, kept after reload). This palette replaced the original grey, black and orange one on the team's request for the chat redesign (30 November); the token names stayed the same, so every component picked it up, and every pairing passes `contrast.mjs`.

## Colour rules

| Use | Token | Notes |
|---|---|---|
| Page background | `--bg` | |
| Text on the page | `--ink`, `--muted` | |
| Panels and cards | `--surface` | White with a `--line` edge. Add class `surface`. |
| Text inside panels | `--on-surface`, `--on-surface-muted` | |
| Main action fill | `--accent` with `--on-accent` text | White on dark green, 8.0:1. |
| Selected toggle (text size), user bubble | `--accent-soft` with a 2px `--accent` border | |
| Footer notice strip | `--notice-bg` | |
| Green text or link on the page | `--accent-ink` | |
| Green text inside cards | `--accent` | |
| Dividers | `--line`, `--line-on-surface` | Decorative only. |
| Input and control borders | `--line-strong`, `--line-on-surface-strong` | |
| Input background on the page | `--field` | |
| Step succeeded, warning, failed | `--ok`, `--warn`, `--danger` in panels; the `-ink` versions on the page | |

- One accent. Green marks the main action (send) and selected states. Do not use it for decoration.
- Green reads as "fine", so urgent never uses it: the urgent card has a 4px `--danger` border, a warning icon and "ด่วน". A failed state always carries an icon and a word, never colour alone.
- Do not add colours. If a new role is needed, add a token to `tokens.css` first, add the pairing to `.kiro/skills/inclusive-design/scripts/contrast.mjs`, and run it.
- Under forced colours (Windows contrast themes) backgrounds and shadows are replaced. `tokens.css` gives `.surface` a system-colour border so panels keep their edge.

## Type rules

| Role | Class | Use |
|---|---|---|
| Display | `t-display` | The one headline fact of a plan, such as "ไม่ต้องเดินทาง". At most once per screen. |
| Headings | `t-h1`, `t-h2`, `t-h3` | Screen title, zone titles, card titles. |
| Body | default (18px), `t-body-lg` (20px) | Reading text. `t-body-lg` for the AI's reply and the plan. |
| Small | `t-small` (16px) | Hints and secondary detail. Nothing the user must read is smaller. |
| Label | `t-label` | Monospace. Latin and numeric metadata only: ticket IDs, step timings, coordinates, model names. |

- Set `<html lang="th">`. The Thai line-heights in `tokens.css` depend on it.
- Put `lang="en"` on a Latin-only display line to get the tight 1.04 leading.
- Thai labels use the sans family automatically. JetBrains Mono has no Thai glyphs.
- No letter-spacing on Thai. No all-caps styling.
- Type sizes are in `rem`, so the user's browser text-size setting applies. Do not write px font sizes in components.

The three families are loaded with `next/font/google` in `src/app/layout.tsx`: Inter, IBM Plex Sans Thai (400, 500, 600) and JetBrains Mono.

## Layout rules

- One page, a chat column of max width `--chat-max`, mobile first. Reading order: footer notice last, otherwise top to bottom: home buttons (before the first message), the conversation, the message box.
- The user's own messages sit on the light page. Each AI reply (question, plan card, step panel) is a dark panel.
- The message box sits at the bottom. It is sticky only when the viewport is taller than about 500px; when zoomed or in landscape it scrolls with the page, so it never covers the focused control.
- Gap between panels `--gap`. Panel padding `--card-padding`.
- `--space-20` is for page-level bands only. Inside the tool use `--space-6` to `--space-12`.
- All corners use `--radius-card` or `--radius-control`. Pills (`--radius-pill`) are for status badges only.

## Components

- **Every target:** at least `--target-min` (48px) tall and wide, `--target-gap` apart.
- **Primary button:** `--accent` fill, `--on-accent` text, `--radius-control`, weight 600. The send button.
- **Suggestion cards (welcome screen):** white, `--line-strong` border, an icon, a bold title and a one-line subtitle. Each sends its service into the real pipeline.
- **Message box:** pinned to the bottom only during a conversation and only on screens 700px or taller, so it never covers the focused control when zoomed. The send button says "ส่ง" next to its arrow.
- **Big home buttons:** secondary style, full width, `t-body-lg`, an icon and a word each.
- **Answer options:** secondary style, full width on a phone.
- **Urgent card:** a white card (`surface`) with a 4px `--danger` border, a warning icon and the word "ด่วน" in its heading. Never a red fill.
- **Secondary button:** transparent, 1px `--line-strong` border (or `--line-on-surface-strong` in a panel).
- **Step row (in a panel):** mono `t-label` for timing and step number, sans for the step name, status badge as a pill, output below in `--on-surface-muted`.
- **Status badge:** pill, icon plus word, coloured with the status tokens.
- **Input:** `--field` background, 1px `--line-strong` border, visible label above.

## Motion

Motion is subtle and tied to real events. The ready-made classes are in [motion.css](motion.css); the rules for using them are in the Kiro `ui` skill.

- Timings: press 100ms, hover and colour 150ms, enter and expand 250ms, the result reveal 400ms. Nothing longer.
- Everything eases out. No ease-in.
- Elements travel 6px and fade. Nothing scales from zero.
- The running step pulses, a finished step draws a check mark, a failed step shakes once, the result is the one larger reveal.
- Hover changes colour or border, never position.
- No scroll-triggered reveals, parallax, or looping decoration.
- No WebGL or canvas background. The source template has one; in a tool it costs build time and competes with the result.
- Under `prefers-reduced-motion`, fades stay and movement is removed. Both CSS files handle this.

## Using the tokens with Tailwind

The mapping is already in `src/app/globals.css`. It imports `tokens.css` and `motion.css`, points `--font-sans` and `--font-mono` at the fonts loaded in `src/app/layout.tsx`, and exposes every colour token as a Tailwind colour:

- `bg-page`, `bg-surface`, `bg-field`, `bg-accent`
- `text-ink`, `text-muted`, `text-on-surface`, `text-on-surface-muted`, `text-on-accent`, `text-accent-ink`
- `border-line`, `border-line-strong`, `border-line-on-surface`
- `text-ok`, `text-warn`, `text-danger` and the `-ink` versions

Spacing, radius and type sizes are used through the variables, for example `p-[var(--space-6)]` and `rounded-[var(--radius-control)]`, or through the `t-*` and `surface` classes.

## What the source did not provide

These were added here and are marked `[derived]` in `tokens.css`: text colours for dark panels, an accent safe for text on the light page, status colours, stronger borders, the heading sizes between 64px and 16px, Thai font and line-heights, shadow, motion timings, focus rings.
