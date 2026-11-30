---
name: inclusive-design
description: Inclusive design, universal design and accessibility for this app, applied at every phase. Covers who is excluded (persona spectrum, older Thai residents, screen reader, keyboard, low vision, tremor, cognitive load, second-language Thai, situational limits like sun glare or one hand), WCAG 2.2 AA, W3C cognitive accessibility, the seven principles of universal design, Microsoft's human-AI guidelines, forms, errors, live announcements of AI steps, focus, zoom, forced colours, reduced motion, plain-language AI output, and accessibility testing. Use when writing requirements, design or tasks for a spec, building or changing any screen, component, form, copy, error message or prompt whose output the user reads, reviewing a design, or when asked about accessibility, a11y, inclusion, WCAG, screen readers or elderly users.
---

# Inclusive design

One design that works for as many people as possible, checked against WCAG 2.2 AA. Use it with the `ui` skill (look and motion) and the `backend` skill (prompts). Where they differ on accessibility, this skill wins; on palette, type and motion values, `ui` wins.

The standard has two levels:

- **Floor (required, checked):** WCAG 2.2 level A and AA, and the rules in this file. Never traded for speed.
- **Above the floor (choices):** universal and inclusive design. Pick the ones that cost little. Name the ones you skip.

## Every phase asks the same question

> Who can't use this, right now, and what is the smallest change that lets them?

Answer it with the persona spectrum. For this app, check each decision against:

| Who | Watch for |
|---|---|
| A blind resident using VoiceOver or TalkBack | Unlabelled controls, silent updates, focus lost after submit, raw JSON read aloud |
| An older resident with low vision and a hand tremor | Small text, low contrast, small or close targets, dragging, anything timed |
| Someone tired, stressed, or with a cognitive disability | Long text, jargon, several choices at once, things that move, losing their input |
| Someone for whom Thai is a second language, or who writes in dialect | Idioms, long sentences, AI that misreads or downgrades their report |
| Anyone outdoors on a phone, one hand, bright sun, slow signal | Thin contrast, small targets, heavy pages, steps that look frozen |
| A keyboard or voice-control user | Non-button click targets, names that differ from the visible words |

## Phase 1: requirements (spec `requirements.md`)

Add one requirement, "Inclusive use", with acceptance criteria in the spec's format. Start from these and keep the ones that apply:

1. WHEN a user operates the page with a keyboard only THEN every action SHALL be available and the focused control SHALL be visible.
2. WHEN an AI step starts, finishes or fails THEN the system SHALL announce it to assistive technology without moving focus.
3. WHEN the result is ready THEN the system SHALL move focus to the result heading.
4. WHEN a submission or a step fails THEN the system SHALL keep everything the user entered.
5. WHEN the page is zoomed to 400% or is 320px wide THEN all content SHALL fit in one column without horizontal scrolling.
6. WHEN the AI writes text the user reads THEN it SHALL be plain Thai with short sentences, units on numbers, and the next thing the user can do.
7. The system SHALL NOT infer or display anything about the person (age, gender, ethnicity, disability, income) from the photo or their writing.
8. The system SHALL accept dialect, typos and mixed-language input without lowering severity.

Also list, in one line each, who the requirement protects. Use the table above.

## Phase 2: design (spec `design.md`)

Add a section "Accessibility and inclusion" with:

- **Exclusions found** and the design decision that removes each.
- **Input methods:** at least two ways to give each required piece of information (photo or text; location from photo, picker or typed).
- **Announcements:** the status-region messages per event (table in `references/patterns.md`).
- **Focus plan:** where focus is at start, during a run, on error, on result.
- **Headings and landmarks:** h1, one h2 per zone, h3 per step.
- **AI honesty:** where the basis of each estimate and any "unknown" appear on screen.
- **Skipped:** what above-the-floor items were left out and why.

## Phase 3: tasks (spec `tasks.md`)

- Any task that creates or changes UI names "Skill: ui, inclusive-design".
- A task that writes a prompt whose output the user reads names "Skill: backend, inclusive-design".
- Accessibility is part of each UI task's done criteria, not a separate task at the end.

## Phase 4: build (the floor)

Read `references/patterns.md` before writing a form, the step trace, the status region or the result. The rules most often missed:

**Structure**
- `<html lang="th">`; Latin-only text inside gets `lang="en"`. A unique, descriptive Thai `<title>`.
- One `<h1>`, an `<h2>` per zone, an `<h3>` per step. Steps in an `<ol>`. DOM order equals visual order.
- Native elements first. Every clickable thing is a `<button>`, `<a href>` or a form control.

**Forms**
- Visible `<label>` and a hint that stays visible. Placeholder is never the label.
- Native file input, no `capture` attribute. Drag, map and camera are extras, never the only way.
- Errors under the field, linked with `aria-describedby`, `aria-invalid` set, focus to the first error, text says what to do.
- Never clear input on error, failure or retry.

**Dynamic updates**
- One `role="status"` region and one `role="alert"` region, present and empty from first render.
- Announce run start, each step done ("ขั้นที่ 2 จาก 3 …"), failures (alert), result ready. Nothing else.
- Submit uses `aria-disabled` while running, not `disabled`, so focus is not lost.
- Focus moves once: to the result heading when it arrives.
- Collapsed step output is `inert`.

**Perception**
- Contrast from tokens only. A new colour pairing is added to `scripts/contrast.mjs` and passes.
- State is icon + word + colour. Icons are `aria-hidden`.
- Text sizes in `rem` (the `t-*` classes). No fixed heights on text. Works at 320px.
- Focus outline from `tokens.css` is never removed. Library focus rings made of box-shadow are deleted.
- Forced colours: panels keep a border (already in `tokens.css`); check new components.

**Operation**
- Targets 44 by 44px with space between. Actions fire on click, not pointer down.
- Visible words are part of the accessible name. No `aria-label` that contradicts visible text.
- No time limits. No content that moves, flashes or appears on its own.

**Words (interface and AI)**
- Plain Thai: short sentences, common words, literal, one idea per sentence, units on numbers, ranges as "X ถึง Y".
- Every error and every "unknown" says what the user can do next.
- The AI shows its basis ("จากเรื่องที่คล้ายกัน 14 เรื่อง", counted in code) and its steps.
- Prompts describe the problem, never the person.

## Phase 5: verify

Run `references/testing.md`: the automated block every time (contrast script, lint, greps), and the manual keyboard, screen reader and zoom passes when a person or a browser tool is available. Add its four report lines to the `verify-before-done` report. Write "not run" with a reason for anything not run; never mark it passed.

## Above the floor (pick if cheap, name if skipped)

- The vision step's description of the photo shown as text next to the preview: lets a blind user confirm the photo shows what they meant.
- A "start over" action that asks once before clearing.
- Answering in the language the resident wrote in. This is a product decision; ask once.
- Letting the user correct the AI's category and rerun from that step (HAX G9).

## Do not

- Add an accessibility overlay widget or a separate "accessible mode". Fix the one page.
- Use ARIA to fix what a native element already does. Wrong ARIA is worse than none.
- Put `aria-live` on the trace or the result as a whole.
- Use colour, position or shape alone to say something.
- Claim WCAG 3.0 conformance; it is a draft.
- Use a disability, an older person or a patient as decoration in the pitch. Describe what the design does.

## References

| When | Read |
|---|---|
| Justifying a decision, writing the spec section, answering "who did you design for?" | `references/principles.md` (universal design, IDRC, Microsoft, COGA, HAX, WCAG 2.2, Thai context, with sources) |
| Building the form, step trace, announcements, result, focus, zoom, forced colours, AI copy | `references/patterns.md` |
| Checking the work | `references/testing.md`, `scripts/contrast.mjs` |
