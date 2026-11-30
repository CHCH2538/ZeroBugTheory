---
inclusion: always
---

# Inclusive design in every task

This app is for every resident: older people, screen reader and keyboard users, people with low vision, tremor or a cognitive disability, people for whom Thai is a second language, and anyone on a phone in the sun with one hand. One page works for all of them. There is no separate accessible version.

The floor is WCAG 2.2 level AA. It is never traded for speed, like the security floor in `project.md`.

## At every decision

Ask: who can't use this, and what is the smallest change that lets them? Load the `inclusive-design` skill whenever the task touches a screen, a form, copy, an error message, a prompt whose output the user reads, or a spec.

## In a spec

- `requirements.md` has an "Inclusive use" requirement with acceptance criteria (starting set in the skill).
- `design.md` has an "Accessibility and inclusion" section: exclusions found, input methods, announcements, focus plan, headings, AI honesty, what was skipped.
- `tasks.md`: UI tasks name "Skill: ui, inclusive-design"; prompt tasks whose output users read name "Skill: backend, inclusive-design".

## The rules most often missed

- Native elements and visible labels. No `onClick` on a `<div>`. No placeholder as label.
- One `role="status"` and one `role="alert"` region, empty from first render. Announce step done, failure and result. Focus moves once, to the result heading.
- Submit uses `aria-disabled` while running, not `disabled`. Collapsed step output is `inert`.
- Never remove the focus outline. Never clear the user's input after an error or retry.
- State is icon + word + colour. Targets 44px. Text in `rem`. Works at 320px and 400% zoom.
- AI text the user reads is plain Thai, says its basis and the next step, and never describes the person.
- No drag-only, map-only or camera-only input. No time limits. Nothing moves on its own.

## Before done

`verify-before-done` includes the accessibility checks in the skill's `references/testing.md`. Unrun manual checks are reported as "not run", never as passed.
