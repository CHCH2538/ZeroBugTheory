---
name: inclusive-design
description: Inclusive design, universal design and accessibility for Bangkok Flow, the one-page Thai chat that turns a spoken or typed problem into a checklist, the nearest office and buttons to navigate, call or share to LINE. Covers who is excluded (older residents as main users, screen reader, keyboard, low vision, colour blindness, Deaf and speech-impaired users, tremor, cognitive load, second-language Thai, caregivers acting for someone, one hand in the sun), WCAG 2.2 AA, W3C cognitive accessibility, universal design, Microsoft's human-AI guidelines, the conversation and its announcements, speech input and read-aloud, answer options, checklists, phone and LINE links, focus, zoom, forced colours, reduced motion, plain-language AI output, and accessibility testing. Use when writing requirements, design or tasks for a spec, building or changing any screen, component, copy, error message or prompt whose output the user reads, reviewing a design, or when asked about accessibility, a11y, inclusion, WCAG, screen readers, voice or elderly users.
---

# Inclusive design

One chat page that works for as many people as possible, checked against WCAG 2.2 AA. Use it with the `ui` skill (look and motion) and the `backend` skill (prompts). Where they differ on accessibility, this skill wins; on palette, type and motion values, `ui` wins.

The app (MVP1 spec, features F1 to F10 and A1 to A6): a resident types or speaks a problem (lost wallet, lost ID card, transfer scam). The AI asks at most 2 questions with answer buttons, then returns a plan: checklist cards from the catalog, the nearest office, and buttons to navigate, call and share to LINE. Emergencies show 191 and 1669 first.

**Scored:** the event's Inclusive Design challenge (UX / Design, 10 points) requires the pitch deck to say who the solution is designed for and how, with reasons. The answer is fixed in `design/DESIGN.md`, "Who this is designed for": six groups, each with its barrier, the features that remove it, a sourced reason and the demo moment that shows it. Every phase below uses that table; do not invent a different list.

The standard has two levels:

- **Floor (required, checked):** WCAG 2.2 level A and AA, and the rules in this file. Never traded for speed.
- **Above the floor:** the rest of the spec's accessibility features (A1 to A3) and universal and inclusive design. Cut only in the agreed order.

## Every phase asks the same question

> Who can't use this, right now, and what is the smallest change that lets them?

Older residents are the main users, not an edge case: over 20% of Bangkok is 60 or older. Check each decision against:

| Who | Watch for | What the spec gives them |
|---|---|---|
| An older resident, slow at typing, unfamiliar with official terms | Small text, small targets, typing required, jargon | 18px text, 48px targets, big home buttons, speech input, plain language |
| A blind resident using VoiceOver or TalkBack | Silent replies, focus lost, a whole checklist read out unasked | Semantic HTML, one status region, focus moved once, read aloud |
| A colour-blind resident | Urgent shown only in orange or red | Icon + word on every state |
| A Deaf or speech-impaired resident | Every route is a phone call | A non-voice channel next to every number, only if verified |
| Someone with tremor or limited movement | Small or close targets, swipes, dragging | 48px targets with gaps, no gestures, full keyboard use |
| Someone stressed (just robbed or scammed), or with a cognitive disability | Long text, many choices, things that move, losing what they typed | At most 2 questions, short plain sentences, input kept |
| A caregiver acting for a parent ("บัตรยายหาย"), or a resident who can't finish alone | The plan assumes the speaker is the card owner | Third-person requests understood; "ส่งให้ลูกหลาน" through LINE |
| Thai as a second language, or a regional dialect | Idioms, long sentences, misread requests | Plain Thai; dialect and typos don't change the result |
| Anyone outdoors on a phone, one hand, bright sun, slow signal | Thin contrast, the message box covering content, steps that look frozen | Contrast checked, the step panel shows progress |

## Phase 1: requirements (spec `requirements.md`)

Add one requirement, "Inclusive use", with acceptance criteria in the spec's format. Start from these:

1. WHEN a user operates the page with a keyboard only THEN every action SHALL be available and the focused control SHALL be visible and not covered by the message box.
2. WHEN the AI replies THEN the system SHALL announce a short summary through the status region, and SHALL NOT read a whole checklist card aloud unasked.
3. WHEN the reply is a question, a plan or an emergency THEN focus SHALL move once: to the first answer option, the plan zone heading, or the 191 call link.
4. WHEN sending fails THEN the system SHALL keep the typed text in the message box.
5. WHEN the page is zoomed to 400% or is 320px wide THEN all content SHALL fit in one column without horizontal scrolling.
6. Every target SHALL be at least 48 by 48px, and body text at least 18px, set in `rem`.
7. Every status (urgent, call to confirm, step done, step failed) SHALL show an icon and a word, never colour alone.
8. WHEN the browser supports speech recognition THEN a "พูดแทนพิมพ์" button SHALL put the recognised text in the message box for editing, never send it automatically, and SHALL say before first use that speech is sent to a service to be turned into text.
9. WHEN the device has a Thai voice THEN each plan card SHALL have a "อ่านออกเสียง" button that the user starts and stops.
10. Every phone number SHALL be a call link with the number visible, and SHALL have a non-voice channel next to it when the catalog has a verified one.
11. WHEN the AI writes text the user reads THEN it SHALL be plain Thai, short sentences, official terms explained, units in words.
12. The system SHALL NOT infer or display anything about the person (age, gender, ethnicity, disability, income), and SHALL treat dialect, typos and mixed language the same as standard Thai.

## Phase 2: design (spec `design.md`)

Add a section "Accessibility and inclusion" with:

- **Who and how:** the groups table from `design/DESIGN.md`, by reference, with each feature's spec ID.
- **Exclusions found** and the decision that removes each (from the table above).
- **Two ways to do each task:** type or speak; read or listen; option buttons or type an answer; GPS or district list or demo location; do it yourself or send it to family on LINE; call or a non-voice channel.
- **Announcements and focus:** the table in `references/patterns.md`, filled in with the real messages.
- **Headings and landmarks:** one `<h1>`; one `<h2>` per zone (conversation, plan, AI steps); one `<h3>` per plan card and per step row; the footer notice is a `<footer>`.
- **Read-aloud text:** built on the server in post-process, with hotline digits spaced and units in words.
- **AI honesty:** where sources, check dates, the travel-time formula and the step panel appear.
- **Skipped:** which features were cut and who that affects.

## Phase 3: tasks (spec `tasks.md`)

- Any task that creates or changes UI names "Skill: ui, inclusive-design".
- A task that writes a prompt or builds text the user reads or hears names "Skill: backend, inclusive-design".
- A4 (tokens) and A5 (screen reader) are part of each UI task's done criteria, not a separate task at the end.
- Agreed cut order when time runs out (`project.md`): F7 (calendar) first; then F4, then A2, then D3. F8 (LINE share) stays: it is the caregiver route and the end of demo D4.

## Phase 4: build (the floor)

Read `references/patterns.md` before building the conversation, the message box, speech, options, a plan card, the office list or the share buttons. The rules most often missed:

**Structure**
- `<html lang="th">`; Latin-only text inside gets `lang="en"`. A unique Thai `<title>`.
- Native elements only for controls. Every clickable thing is a `<button>`, `<a href>` or a form control.
- DOM order equals visual order.

**The conversation**
- Exactly one `role="status"` and one `role="alert"` region, present and empty from first render. No other `aria-live` or `role="log"`.
- Each AI reply is announced as one short line in the status region ("ได้แผนแล้ว มี 2 ขั้น"), along with "กำลังคิด…", "กำลังฟัง…" and send errors. Emergencies and failed steps go to the alert region. A whole card is never put in a live region.
- The conversation is a plain `<ol>`; each turn names its speaker with visually hidden text.
- Focus moves once per AI reply: first option, plan zone heading, or the 191 link. It stays put otherwise.
- The send button uses `aria-disabled` while waiting, not `disabled`.
- Typed text is cleared only after the server accepted it.

**Speech in and out (A1, A2)**
- Speech input: a toggle button with a visible word and `aria-pressed`; result into the box, never auto-sent; permission refused or nothing heard shown in words; hidden only when the API is missing.
- Read aloud: a button the user presses; stop button while speaking; only when a Thai voice exists; never plays on its own; stops when a new reply arrives.

**Perception**
- Contrast from tokens only. A new colour pairing goes into `scripts/contrast.mjs` and passes.
- State is icon + word + colour. Icons are `aria-hidden`.
- Text sizes through the `t-*` classes (rem). No fixed heights on text. Works at 320px.
- Never remove the focus outline. Delete box-shadow focus rings from library components.
- The urgent card is a dark panel with an orange border, icon and "ด่วน", not an orange fill.

**Operation**
- Targets at least `--target-min` (48px), `--target-gap` apart. No swipe or drag.
- Visible words are part of each control's accessible name. Icon-only buttons are not allowed.
- The message box never covers a focused control (sticky only on tall viewports).
- No time limits for the user. The 15-second AI timeout shows the big-button menu, it never clears anything.

**Words (interface, AI and spoken)**
- Plain Thai: short sentences, common words, literal, one idea each, units in words ("1.2 กิโลเมตร"), ranges as "X ถึง Y".
- Official terms explained once in brackets.
- Every error, "unsupported" and fallback says what the user can do next, with a hotline.
- Sources and check dates on every checklist. The travel-time formula is shown.
- Prompts describe the situation, never the person.

- A task that adds or cuts a feature updates the "What we built" column in `design/DESIGN.md`, so the pitch never claims a cut feature.

## Phase 5: verify

Run `references/testing.md`: the automated block every time, and the manual keyboard, screen reader, zoom, speech and colour checks when a person or a browser tool is available. Add its report lines to the `verify-before-done` report. Write "not run" with a reason for anything not run; never mark it passed.

## Phase 6: pitch

- One slide, "ออกแบบมาเพื่อใคร และอย่างไร", built from `design/DESIGN.md` ("The pitch slide").
- Each group on the slide has its number with the source, and a demo moment the judges will actually see.
- Capture the screenshots it needs during verification: the big speech button, the urgent card normal and under Chrome's colour-blind emulation, the LINE share message, and a short VoiceOver clip of D1.
- Claim only what passed in the verify report. Cut features go under Roadmap, with who they would have served.

## Do not

- Add an accessibility overlay widget or a separate "accessible mode". Fix the one page.
- Use ARIA to do what a native element already does.
- Put a whole plan card inside a live region.
- Use colour, position or shape alone to say something.
- Show a non-voice channel (TTRS, an online form) that has no source and check date in the catalog.
- Send recognised speech without letting the user read it first.
- Claim WCAG 3.0 conformance; it is a draft.
- Use a disabled or older person as decoration in the pitch. Describe what the design does.

## References

| When | Read |
|---|---|
| Justifying a decision, writing the spec section, answering "who did you design for?" | `references/principles.md` |
| Building the conversation, message box, speech, options, plan cards, offices, call and share buttons, step trace, AI copy | `references/patterns.md` |
| Checking the work | `references/testing.md`, `scripts/contrast.mjs` |
