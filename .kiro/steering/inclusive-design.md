---
inclusion: always
---

# Inclusive design in every task

Bangkok Flow is for every resident. Older people are the main users, not an edge case. It also serves screen reader and keyboard users, people with low vision, colour blindness, tremor or a cognitive disability, Deaf and speech-impaired people, caregivers acting for a parent, people for whom Thai is a second language, and anyone on a phone in the sun with one hand. One page works for all of them. There is no separate accessible version.

Every task can be done at least two ways: type or speak, read or listen, call or write, do it yourself or send it to family on LINE.

This is scored: the event's Inclusive Design challenge (UX / Design, 10 points) requires the pitch deck to say who it is designed for and how, with reasons. That answer lives in `design/DESIGN.md`, "Who this is designed for". Every design decision traces to a group there, and a feature added or cut updates that table.

The floor is WCAG 2.2 level AA. It is never traded for speed, like the security floor in `project.md`.

## At every decision

Ask: who can't use this, and what is the smallest change that lets them? Load the `inclusive-design` skill whenever the task touches a screen, a form, copy, an error message, a prompt whose output the user reads, or a spec.

## In a spec

- `requirements.md` has an "Inclusive use" requirement with acceptance criteria (starting set in the skill).
- `design.md` has an "Accessibility and inclusion" section: exclusions found, input methods, announcements, focus plan, headings, AI honesty, what was skipped.
- `tasks.md`: UI tasks name "Skill: ui, inclusive-design"; prompt tasks whose output users read name "Skill: backend, inclusive-design".

## The rules most often missed

- Native elements and visible labels. No `onClick` on a `<div>`. No placeholder as label.
- Exactly one `role="status"` and one `role="alert"` region, empty from first render. Each AI reply is announced as one short line, never a whole card. Focus moves once per reply: first option, plan heading, or the 191 link.
- Submit uses `aria-disabled` while running, not `disabled`. Collapsed step output is `inert`. Typed text is cleared only after the server accepted it.
- Speech input is never sent automatically, and the user is told first that speech is sent away to become text. Read aloud starts only when pressed.
- Every phone number is a visible `tel:` link with a verified non-voice channel beside it where the Catalog has one.
- Never remove the focus outline. Never clear the user's input after an error or retry.
- State is icon + word + colour; the urgent card is a border plus "ด่วน", not an orange fill. Targets 48px, 8px apart. Body text 18px, in `rem`. Works at 320px and 400% zoom.
- AI text the user reads is plain Thai, says its basis and the next step, and never describes the person.
- No drag-only, map-only or camera-only input. No time limits. Nothing moves on its own.

## Before done

`verify-before-done` includes the accessibility checks in the skill's `references/testing.md`. Unrun manual checks are reported as "not run", never as passed.
