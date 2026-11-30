# Principles: what the research says, and what it means for this app

Five bodies of work, each paraphrased, each followed by what it changes in this app. Use this file to justify a design decision or to answer a judge's "who did you design for?".

The app, Bangkok Flow: a resident types or speaks a problem in everyday Thai (lost wallet, lost ID card, transfer scam). A five-step pipeline understands it, asks at most 2 questions, retrieves the catalog facts and plans the order. The result is checklist cards, the nearest office and links to navigate, call and share to LINE. Emergencies go straight to 191 and 1669.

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
| 1 | Equitable use | Same means of use for everyone; no segregated "accessible version"; privacy and safety equal for all. | One chat page for screen reader, keyboard, voice and thumb users. No "accessible mode". GPS stays in the browser; the user is told before speech is sent away to be transcribed. |
| 2 | Flexibility in use | Choice of method, left or right hand, the user's own pace. | Type or speak; read or listen; tap an option or type an answer; GPS, district list or demo location; do it yourself or send it to family on LINE; call or a non-voice channel. No time limits on the user. |
| 3 | Simple and intuitive | Remove needless complexity; work for any literacy level and concentration level; give feedback during and after. | Three big service buttons. At most 2 questions. Plain Thai, official terms explained. Cards numbered "ขั้นที่ 1 จาก 2". |
| 4 | Perceptible information | Redundant modes (text, icon, shape); contrast; legibility; works with assistive devices. | Urgent = icon + "ด่วน" + border. Contrast checked by script. Replies announced. Read-aloud on each plan. |
| 5 | Tolerance for error | Arrange to prevent errors; warn; fail safe. | Typed text kept after any failure. Speech is never auto-sent. AI failure falls back to the big-button menu. Emergencies stop the flow and show 191 first. |
| 6 | Low physical effort | Little repetition, little sustained effort. | One sentence or one button starts it. Never ask twice. No swipe or drag. Share the plan instead of copying it out. |
| 7 | Size and space for approach and use | Reach and hand size do not matter. | Targets at least 48px with 8px gaps. Send button within thumb reach. Works at 320px wide and at 400% zoom. |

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
| Hear and speak | Deaf, speech-impaired | Ear infection, lost voice | Noisy street, a quiet room where you can't speak aloud |
| Attention and memory | ADHD, memory loss, dementia | Shock after a theft or a scam | Interrupted mid-conversation |
| Do it at all | Can't use a phone alone | In hospital | No phone with them (it was stolen) |
| Connection and device | (n/a) | Data plan used up | Slow mobile signal, old Android phone |

Hearing matters here: hotlines are the main route in D2 and D3. Every number needs a non-voice route beside it where one exists and is verified. Speech input and read-aloud are additions; nothing may depend on them. Do not add sound-only feedback.

### Who this app must not exclude (Thailand facts)

- Over 20% of Thailand's population is aged 60 or over in 2025 ([UNFPA Thailand](https://thailand.unfpa.org/en/UNFPA-Thailand-Policy-Brief-English)); the MVP1 spec cites the same for Bangkok ([Krungthep Turakij](https://www.bangkokbiznews.com/social/1022359)). Older residents are the main users of this app. Design for low vision, tremor, slow typing and unfamiliar official terms.
- Thailand's relay service for Deaf people (TTRS) has been suspended before for lack of funding ([Amarin TV](https://www.amarintv.com/spotlight/sustainability/517820)). Show it only after checking it on the day.
- Browser speech recognition is not supported everywhere, and on Chrome the audio is processed on a server ([caniuse](https://caniuse.com/speech-recognition), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API)). It is an extra way in, never the only one, and the user is told before using it.
- About 4.2 million people in Thailand have a disability, roughly half of them registered ([ILO, via UNESCAP](https://www.unescap.org/sites/default/d8files/event-documents/Session%202_Kenichi%20Hirose,%20ILO.pdf)).
- Thailand's own guideline is the Thai Web Content Accessibility Guidelines 2022 (TWCAG 2022), published by the Department of Empowerment of Persons with Disabilities ([PDF](https://www.onde.go.th/assets/portals/1/files/AccessibilityGuideline.pdf)). It follows WCAG 2.x. Meeting WCAG 2.2 AA covers it.
- Many residents write Thai with typos, regional dialect, Thai and English mixed, or are migrant workers for whom Thai is a second language. Speech recognition adds its own errors. The AI step must accept all of it without penalty.

## 4. Cognitive accessibility (W3C COGA)

[Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/) (W3C Working Group Note) goes beyond WCAG. Its eight objectives, applied:

| Objective | In this app |
|---|---|
| 1. Help users understand what things are and how to use them | Familiar controls: real buttons, real checkboxes. Icons always have a word. The page says what it does in one sentence. |
| 2. Help users find what they need | Home buttons, then the conversation, then the message box. Plan cards numbered with headings. |
| 3. Use clear and understandable content | Short sentences, common words, literal language, official terms explained. Units in words ("1.2 กิโลเมตร", "100 บาท"). |
| 4. Help users avoid mistakes and correct them | Hint before typing. Typed text kept on error. Recognised speech editable before sending. Options plus free typing. |
| 5. Help users focus | Nothing moves or appears unless the user or a real reply caused it. No pop-ups. The step panel is closed by default. |
| 6. Do not rely on memory | Never ask twice. The conversation stays on screen. The plan can be ticked, read aloud, shared and kept in LINE. |
| 7. Provide help and support | Hints sit next to the field and stay visible (no placeholder-only hints). Errors say what to do next. |
| 8. Support adaptation and personalisation | Respect OS settings: text size, zoom, reduced motion, high-contrast colours, dark-panel content stays readable when colours are forced. |

## 5. Human-AI interaction (Microsoft HAX, 18 guidelines)

[Guidelines for Human-AI Interaction](https://www.microsoft.com/en-us/research/articles/guidelines-for-human-ai-interaction-eighteen-best-practices-for-human-centered-ai-design/), Amershi et al., CHI 2019. AI output is a new source of exclusion: wrong, overconfident or biased output hurts the people least able to check it. The guidelines that apply to a one-page demo:

| Guideline | In this app |
|---|---|
| G1 Make clear what the system can do | One sentence at the top and the three service buttons show exactly what it covers. The footer says it is not a government site. |
| G2 Make clear how well it can do it | Sources and check dates on every checklist; the travel-time formula shown; "โทรยืนยัน" on police stations. |
| G4 Show contextually relevant information | The plan is for this situation: only the services and conditions confirmed. |
| G5 Match relevant social norms | Calm, polite Thai to someone who may have just been robbed or scammed. No blame. |
| G6 Mitigate social biases | Describe the situation, never the person. Dialect, typos and second-language Thai get the same service. |
| G9 Support efficient correction | Type a correction at any time; options plus free text. |
| G10 Scope services when in doubt | Ask (at most 2 questions) or say "not supported" with 1111 or 1555. Never a confident guess. |
| G11 Make clear why the system did what it did | The step panel on each reply shows the five steps and what each found. |

The rest (memory, learning over time, global settings, change notices) do not apply to a single-session demo. Skip them.

## 6. WCAG 2.2: what is new since 2.1

Published 5 October 2023 ([What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)). Nine new criteria; 4.1.1 Parsing removed. The ones at A or AA that touch this app:

| SC | Level | Rule | In this app |
|---|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | A focused control is never fully hidden by sticky content. | The sticky message box: sticky only on tall viewports, plus `scroll-padding-bottom`. |
| 2.5.7 Dragging Movements | AA | Anything done by dragging also works with single clicks. | No swipe, drag or long-press anywhere. |
| 2.5.8 Target Size (Minimum) | AA | Targets at least 24 by 24 CSS px, or spaced so a 24px circle fits. | This app uses 48px, which also meets the AAA 2.5.5 (44px). |
| 3.2.6 Consistent Help | A | Help in the same place across pages. | One page. Keep any help text in one fixed place. |
| 3.3.7 Redundant Entry | A | Do not make users re-enter what they gave in the same process. | The browser holds the conversation; a failed send keeps the text; questions already answered are not asked again. |
| 3.3.8 Accessible Authentication (Minimum) | AA | No memory or puzzle test to log in. | No login in this app. If one is ever added, no CAPTCHA puzzle, allow paste and password managers. |

WCAG 3.0 is still a Working Draft (latest 10 September 2026, [publication history](https://www.w3.org/standards/history/wcag-3.0/)). Do not claim conformance to it.

## 7. The rules that follow from all of this

These are the decisions the skill turns into a checklist:

1. **Floor:** WCAG 2.2 AA, checked, every time.
2. **One design for everyone** (universal design 1): no separate accessible version, no overlay widget.
3. **At least two ways to do each task** (universal design 2, IDRC 1, MVP1 spec): type or speak, read or listen, call or write, do it or send it to family.
4. **Say it in more than one way** (universal design 4): icon + word + colour; visual change + announcement.
5. **Forgive** (universal design 5, COGA 4, WCAG 3.3.7): never lose input, never punish a retry.
6. **Plain language, including the AI's** (COGA 3, HAX G5): the model's text is interface copy and follows the same rules.
7. **Be honest about the AI** (HAX G2, G10, G11): show basis, show uncertainty, show the steps.
8. **Respect the user's settings** (COGA 8, IDRC 1): text size, zoom, reduced motion, forced colours, language.
9. **Ask "who is still missing?"** (IDRC 2) at requirements, design and review.
