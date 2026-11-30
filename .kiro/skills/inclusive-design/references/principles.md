# Principles: what the research says, and what it means for this app

Five bodies of work, each paraphrased, each followed by what it changes in this app. Use this file to justify a design decision or to answer a judge's "who did you design for?".

The app: a Thai resident reports a city problem with a photo, some text and a location. AI steps read it, classify it, find similar past tickets and estimate what happens next. Every step is shown on screen.

## 1. Three terms, one job

| Term | What it is | Source |
|---|---|---|
| Accessibility | Meeting a testable standard so disabled people can perceive, operate and understand the product. Here: WCAG 2.2 level AA. | [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| Universal design | One design usable by as many people as possible, without adaptation or a separate version. | [NC State Center for Universal Design, 1997](https://design.ncsu.edu/research/center-for-universal-design/) |
| Inclusive design | A process: find who is excluded, design with them, and let the design flex per person. Covers ability, language, culture, age and situation. | [IDRC, OCAD University](https://idrc.ocadu.ca/about/philosophy/), [Microsoft Inclusive Design](https://inclusive.microsoft.design/) |

Accessibility is the floor and is checked. Universal and inclusive design decide what to build above the floor. They never replace the floor.

## 2. Universal design: the seven principles

Compiled in 1997 by Ron Mace and colleagues at NC State. Paraphrased, with the guideline that matters most for a web tool.

| # | Principle | In short | In this app |
|---|---|---|---|
| 1 | Equitable use | Same means of use for everyone; no segregated "accessible version"; privacy and safety equal for all. | One page that works with a screen reader, a keyboard and a thumb. No separate "accessible mode". Reading location from the photo is shown and editable, so nobody's location is sent without them seeing it. |
| 2 | Flexibility in use | Choice of method, left or right hand, the user's own pace. | Photo or text, either one enough when the pipeline allows. Location from the photo, a district picker, or typed. No time limits. Controls reachable by one thumb on either side. |
| 3 | Simple and intuitive | Remove needless complexity; work for any literacy level and concentration level; give feedback during and after. | One primary button. Steps numbered "2 of 3". Plain Thai. Each step says what it found. |
| 4 | Perceptible information | Redundant modes (text, icon, shape); contrast; legibility; works with assistive devices. | Status = icon + word + colour. Contrast checked by script. Every update announced to screen readers. |
| 5 | Tolerance for error | Arrange to prevent errors; warn; fail safe. | Input is kept after any failure. A failed step keeps the earlier results and offers a retry. Destructive actions ("start over") are separated from the primary button. |
| 6 | Low physical effort | Little repetition, little sustained effort. | Example inputs to load with one tap. Never ask for the same thing twice. No dragging required. |
| 7 | Size and space for approach and use | Reach and hand size do not matter. | Targets at least 44px with space between them. Primary action within thumb reach on a phone. Works at 320px wide and at 400% zoom. |

## 3. Inclusive design

### IDRC (Jutta Treviranus): three dimensions

Paraphrased from [IDRC's philosophy page](https://idrc.ocadu.ca/about/philosophy/):

1. **Recognise diversity and uniqueness.** Needs spread out the further people are from the "average user", so one rigid solution fails at the edges. Digital design can flex per person, and the person stays in control of those choices.
2. **Inclusive process and tools.** Design with the people who are currently excluded, from the start. At each iteration ask who is still missing.
3. **Broader beneficial impact.** Decisions ripple outward. Designing for the margins tends to improve things for everyone.

IDRC also notes a person is many things at once: blind but not a Braille reader, Thai as a second language, tired and distracted. Design for combinations, not for one label.

### Microsoft: principles and the persona spectrum

From [Microsoft Inclusive Design](https://inclusive.microsoft.design/):

- **Recognise exclusion.** Exclusion comes from a mismatch between a person and the design, usually caused by the designer's own assumptions.
- **Learn from diversity.** People who adapt every day are the experts.
- **Solve for one, extend to many.** A fix for a permanent disability helps people with a temporary or situational one.

The persona spectrum applies one need across three durations. For this app:

| Need | Permanent | Temporary | Situational |
|---|---|---|---|
| See the screen | Blind, low vision, colour-blind | Eye infection, lost glasses | Bright sun on a phone outdoors at the problem site |
| Use hands | Tremor, one arm, limited grip | Broken wrist | Holding an umbrella or a child; on a moving bus |
| Read and understand | Dyslexia, intellectual disability, dementia | Concussion, medication | Stressed about a flood, Thai as a second language, distracted |
| Hear | Deaf | Ear infection | Noisy street |
| Attention and memory | ADHD, memory loss | Grief, lack of sleep | Interrupted mid-report |
| Connection and device | (n/a) | Data plan used up | Slow mobile signal, old Android phone |

The app has no audio, so hearing needs are met by default. Do not add sound-only feedback.

### Who this app must not exclude (Thailand facts)

- Over 20% of Thailand's population is aged 60 or over in 2025 ([UNFPA Thailand](https://thailand.unfpa.org/en/UNFPA-Thailand-Policy-Brief-English)). Older residents report street problems. Design for low vision, tremor and unfamiliarity with apps.
- About 4.2 million people in Thailand have a disability, roughly half of them registered ([ILO, via UNESCAP](https://www.unescap.org/sites/default/d8files/event-documents/Session%202_Kenichi%20Hirose,%20ILO.pdf)).
- Thailand's own guideline is the Thai Web Content Accessibility Guidelines 2022 (TWCAG 2022), published by the Department of Empowerment of Persons with Disabilities ([PDF](https://www.onde.go.th/assets/portals/1/files/AccessibilityGuideline.pdf)). It follows WCAG 2.x. Meeting WCAG 2.2 AA covers it.
- Many residents write Thai with typos, regional dialect, Thai and English mixed, or are migrant workers for whom Thai is a second language. The AI steps must accept that input without penalty.

## 4. Cognitive accessibility (W3C COGA)

[Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/) (W3C Working Group Note) goes beyond WCAG. Its eight objectives, applied:

| Objective | In this app |
|---|---|
| 1. Help users understand what things are and how to use them | Familiar controls: a real button, a real file picker. Icons always have a word next to them. The page says what it does in one sentence. |
| 2. Help users find what they need | Three zones in a fixed order: input, steps, result. Clear headings. |
| 3. Use clear and understandable content | Short sentences, common words, literal language, no double negatives. Numbers with units, written as words where symbols confuse ("3 ถึง 5 วัน", not "3–5d"). |
| 4. Help users avoid mistakes and correct them | Say what a valid input looks like before they type. Keep their input on error. Accept different formats (any photo, any length of text up to the cap). |
| 5. Help users focus | Nothing moves or appears unless the user caused it. No carousels, no auto-playing anything, no pop-ups. |
| 6. Do not rely on memory | Never ask for something twice. The step trace shows what was entered and found, so nothing must be remembered. |
| 7. Provide help and support | Hints sit next to the field and stay visible (no placeholder-only hints). Errors say what to do next. |
| 8. Support adaptation and personalisation | Respect OS settings: text size, zoom, reduced motion, high-contrast colours, dark-panel content stays readable when colours are forced. |

## 5. Human-AI interaction (Microsoft HAX, 18 guidelines)

[Guidelines for Human-AI Interaction](https://www.microsoft.com/en-us/research/articles/guidelines-for-human-ai-interaction-eighteen-best-practices-for-human-centered-ai-design/), Amershi et al., CHI 2019. AI output is a new source of exclusion: wrong, overconfident or biased output hurts the people least able to check it. The guidelines that apply to a one-page demo:

| Guideline | In this app |
|---|---|
| G1 Make clear what the system can do | One sentence above the input: what it reads and what it returns. |
| G2 Make clear how well it can do it | Estimates name their basis, computed in code: "from 14 similar reports". |
| G4 Show contextually relevant information | Each step's real output in the trace. |
| G5 Match relevant social norms | Polite, neutral Thai. No blame, no jokes about the problem. |
| G6 Mitigate social biases | Prompts describe the problem only. Never infer age, gender, ethnicity, disability or income from a photo or from how someone writes. Dialect and typos do not lower severity or priority. |
| G9 Support efficient correction | The input stays editable; the user can fix it and run again. |
| G10 Scope services when in doubt | When the model is unsure it says "unknown", and the screen says so in plain words with what the user can do. Never a confident guess. |
| G11 Make clear why the system did what it did | The step trace is the explanation: what each step saw and decided. |

The rest (memory, learning over time, global settings, change notices) do not apply to a single-session demo. Skip them.

## 6. WCAG 2.2: what is new since 2.1

Published 5 October 2023 ([What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)). Nine new criteria; 4.1.1 Parsing removed. The ones at A or AA that touch this app:

| SC | Level | Rule | In this app |
|---|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | A focused control is never fully hidden by sticky content. | No sticky header or footer over the form. If one is added, use `scroll-padding`. |
| 2.5.7 Dragging Movements | AA | Anything done by dragging also works with single clicks. | Map pin or drag-to-upload always has a picker or a button alternative. |
| 2.5.8 Target Size (Minimum) | AA | Targets at least 24 by 24 CSS px, or spaced so a 24px circle fits. | This app uses 44px, which also meets the AAA 2.5.5. |
| 3.2.6 Consistent Help | A | Help in the same place across pages. | One page. Keep any help text in one fixed place. |
| 3.3.7 Redundant Entry | A | Do not make users re-enter what they gave in the same process. | Retry and "run again" keep photo, text and location. |
| 3.3.8 Accessible Authentication (Minimum) | AA | No memory or puzzle test to log in. | No login in this app. If one is ever added, no CAPTCHA puzzle, allow paste and password managers. |

WCAG 3.0 is still a Working Draft (latest 10 September 2026, [publication history](https://www.w3.org/standards/history/wcag-3.0/)). Do not claim conformance to it.

## 7. The rules that follow from all of this

These are the decisions the skill turns into a checklist:

1. **Floor:** WCAG 2.2 AA, checked, every time.
2. **One design for everyone** (universal design 1): no separate accessible version, no overlay widget.
3. **More than one way in** (universal design 2, IDRC 1): photo or text; picker or photo location; mouse, touch, keyboard, voice, screen reader.
4. **Say it in more than one way** (universal design 4): icon + word + colour; visual change + announcement.
5. **Forgive** (universal design 5, COGA 4, WCAG 3.3.7): never lose input, never punish a retry.
6. **Plain language, including the AI's** (COGA 3, HAX G5): the model's text is interface copy and follows the same rules.
7. **Be honest about the AI** (HAX G2, G10, G11): show basis, show uncertainty, show the steps.
8. **Respect the user's settings** (COGA 8, IDRC 1): text size, zoom, reduced motion, forced colours, language.
9. **Ask "who is still missing?"** (IDRC 2) at requirements, design and review.
