# Requirements Document

## Introduction

This spec redesigns the single page of ที่เดียว (formerly Bangkok Flow) from a form with a text box into a mobile-first chat, based on the team's reference screenshot (app name "ที่เดียว"). Only the front end changes. `POST /api/pipeline`, `POST /api/transcribe`, the pipeline steps and `src/lib/pipeline/schema.ts` stay as they are.

Every existing feature stays and moves into the chat: service selection and sorting questions (F2), the checklist card (F3), next service (F4), nearest offices with navigate (F5, F6), calendar (F7), send to LINE (F8), the emergency panel with 191 and 1669 (F9), unsupported and failure handling (F10), speech input (A1), read aloud (A2) and the visible AI step trace. The cut order from `project.md` still applies: F7 first, then F4, then A2, then D3. F2, F3, F8, F9 and the security and accessibility floors are never cut.

### Constraints and assumptions

- **U1 Palette.** `design/DESIGN.md` and the `ui` rule fix the palette (light grey, near-black panels, orange accent). The user explicitly asked for the reference look (cream background, dark teal-green primary, beige borders). Resolution: the user's request wins. The new colours are added as tokens in `design/tokens.css`, every new pairing is added to `.kiro/skills/inclusive-design/scripts/contrast.mjs` and passes, and `design/DESIGN.md` is updated to match. Components still use tokens only. Typefaces, spacing, radius and motion tokens stay.
- **U2 Name.** The project and the page are both named "ที่เดียว" (formerly Bangkok Flow). Folder, file and table names that contain `bangkok-flow` keep their old names.
- **U3 Suggestion cards.** The reference shows three suggestion cards. They map to the existing Service_Ids `police_report_theft`, `id_card_lost` and `online_fraud` (the D1 to D4 services) and call the real pipeline. The six-button Fallback_Menu from the MVP spec stays for failures and timeouts.
- **U4 No mocked output.** Every assistant message comes from the real stream of `/api/pipeline`. No reply, step record or plan is written in the front end.
- **U5 Placeholder.** The reference composer shows only a placeholder. A visible label is added, because a placeholder is not a label (WCAG 3.3.2).
- **U6 Scope.** No new route, no new npm package, no state library, no change to the server. Files follow `architecture.md` (`src/components/pipeline/`, `src/lib/shared/` for pure browser helpers).

## Glossary

- **Chat_Page**: The single page at `/`, served by `src/app/page.tsx`.
- **Header**: The top bar holding the App_Name and the Text_Size_Control.
- **App_Name**: The text "ที่เดียว", shown as the page's single `<h1>`.
- **Text_Size_Control**: Three buttons "A-", "A" and "A+" that set the page text size.
- **Welcome_Block**: The block shown before the first message: heading "มีเรื่องอะไรให้ช่วยคะ", subtext, the Speak_Button and the Suggestion_Cards.
- **Speak_Button**: The full-width primary button with a microphone icon, labelled "กดแล้วพูดเล่าเรื่อง", which records speech for `/api/transcribe`.
- **Suggestion_Card**: One of three outlined buttons with an icon, a bold title and a subtitle that starts a request for one Service_Id.
- **Composer**: The message box at the bottom: a labelled text field and a send button with an arrow icon.
- **Thread**: The ordered list of chat turns that replaces the Welcome_Block after the first send.
- **User_Bubble**: A Thread turn holding the text the user sent.
- **Assistant_Turn**: A Thread turn holding one pipeline run: its Step_Trace and its result (question, plan cards, emergency panel or unsupported message).
- **Step_Trace**: The visible list of pipeline steps with state, real time and real output, from the existing step records.
- **Fallback_Menu**: The list of six service buttons shown after a failure or timeout.
- **Disclaimer_Footer**: The strip at the bottom of the page with the planning-only notice and the 191 `tel:` link.
- **Status_Region**: The page's single `role="status"` element.
- **Alert_Region**: The page's single `role="alert"` element.
- **Pipeline_Route**: `POST /api/pipeline`, unchanged.

## Requirements

### Requirement 1: Header and text size

**User Story:** As an older resident with low vision, I want to make the text bigger with one tap, so that I can read the plan without zooming.

#### Acceptance Criteria

1. THE Header SHALL show the App_Name as the only `<h1>` on the Chat_Page and the Text_Size_Control on the same row.
2. THE Text_Size_Control SHALL offer three sizes: "A-" sets body text to 1.125rem (18px), "A" sets 1.25rem (20px), and "A+" sets 1.5rem (24px), with every other text role scaling by the same ratio.
3. WHEN the Chat_Page loads for the first time, THE Text_Size_Control SHALL select "A".
4. WHEN a user presses a Text_Size_Control button, THE Chat_Page SHALL apply that size to all text and mark that button with `aria-pressed="true"` and the other two with `aria-pressed="false"`.
5. THE Text_Size_Control SHALL show the selected button with a border and a fill, so the selection is visible without relying on colour hue alone.
6. WHEN the Chat_Page is reloaded, THE Chat_Page SHALL restore the last chosen size from browser storage before the first paint of text.
7. THE Text_Size_Control buttons SHALL each have an accessible name that includes the visible text and states the size in Thai (for example "A+ ตัวอักษรใหญ่").

### Requirement 2: Welcome block

**User Story:** As a resident who does not know the service name, I want one big button to speak and three common topics to tap, so that I can start without typing.

#### Acceptance Criteria

1. WHILE the Thread is empty, THE Chat_Page SHALL show the Welcome_Block with the heading "มีเรื่องอะไรให้ช่วยคะ" and the subtext "เล่ามาได้เลยค่ะ เราจะบอกว่าต้องไปที่ไหน เตรียมอะไร ให้ไปครั้งเดียวจบ".
2. WHERE the browser supports audio recording, THE Welcome_Block SHALL show the Speak_Button with a microphone icon and the text "กดแล้วพูดเล่าเรื่อง".
3. THE Welcome_Block SHALL show the label "หรือเลือกเรื่องที่ใกล้เคียง" followed by three Suggestion_Cards: "ของหาย / ถูกขโมย" with "แจ้งความที่ สน.", "บัตรประชาชนหาย" with "ทำบัตรใหม่ที่สำนักงานเขต", and "โดนโกงออนไลน์" with "อายัดบัญชี + แจ้งความออนไลน์".
4. WHEN a user presses a Suggestion_Card, THE Chat_Page SHALL add a User_Bubble with the card title and send the request with its Service_Id to the Pipeline_Route.
5. WHEN the first message is sent, THE Chat_Page SHALL replace the Welcome_Block with the Thread.
6. Each Suggestion_Card SHALL be a native `<button>` whose accessible name contains its title and subtitle, with its icon marked `aria-hidden`.

### Requirement 3: Composer

**User Story:** As a resident, I want to type my problem in a chat box at the bottom, so that I can talk to the app like a chat.

#### Acceptance Criteria

1. THE Composer SHALL show a text field with a visible label "พิมพ์เล่าเรื่อง", the hint "พิมพ์เล่าเรื่องตรงนี้ก็ได้ค่ะ", a 500-character limit, and a send button whose accessible name is "ส่งเรื่องนี้".
2. WHEN a user presses the send button or Enter without Shift, THE Composer SHALL send the trimmed text as a User_Bubble to the Pipeline_Route.
3. IF a user sends empty text, THEN THE Composer SHALL show an inline message under the field that says what to type, with an icon and words, and keep focus in the field.
4. WHILE a request is running, THE send button SHALL carry `aria-disabled="true"`, keep keyboard focus, and ignore presses.
5. WHEN the Pipeline_Route accepts the request, THE Composer SHALL clear the text field.
6. IF the request fails, THEN THE Composer SHALL keep or restore the user's text in the field.
7. WHILE the viewport is at least 500px tall, THE Composer SHALL stay pinned to the bottom of the viewport, and the Chat_Page SHALL keep the focused control fully visible above the Composer.
8. WHILE the viewport is less than 500px tall, THE Composer SHALL scroll with the page.
9. WHERE the browser supports audio recording, THE Composer SHALL also offer a speech button with the visible word "พูด" after the Welcome_Block is gone.

### Requirement 4: Thread

**User Story:** As a resident, I want my messages and the app's answers in one conversation, so that I can follow what happened and answer follow-up questions.

#### Acceptance Criteria

1. THE Thread SHALL be an ordered list in which each turn names its speaker with visually hidden text ("คุณพูดว่า", "ที่เดียวตอบว่า").
2. THE Chat_Page SHALL show User_Bubbles aligned to the end side on the page background and Assistant_Turns as panels aligned to the start side.
3. WHEN a request starts, THE Chat_Page SHALL add an Assistant_Turn that shows the Step_Trace as step records arrive from the Pipeline_Route.
4. WHEN the final response arrives, THE Assistant_Turn SHALL show the result below its Step_Trace: the question with 2 to 4 option buttons, the plan cards, the emergency panel, or the unsupported message with hotline links.
5. WHEN a user presses an option button, THE Chat_Page SHALL add a User_Bubble with the option text and send it as the next user message.
6. WHEN a newer Assistant_Turn exists, THE Chat_Page SHALL show earlier question turns as text only, with their option buttons removed.
7. WHEN a user sends a follow-up message, THE Chat_Page SHALL append it to the Thread and send the conversation history the Pipeline_Route already expects.
8. THE Chat_Page SHALL show every Assistant_Turn's text, step output and plan content from the Pipeline_Route stream only, as plain text.
9. WHEN the Step_Trace of an Assistant_Turn is complete and a result is shown, THE Assistant_Turn SHALL collapse the Step_Trace behind a disclosure button with `aria-expanded`, and SHALL mark the collapsed output `inert`.

### Requirement 5: Existing features inside the chat

**User Story:** As a resident, I want the same plan, checklist, offices and share buttons as before, so that the new look loses nothing.

#### Acceptance Criteria

1. WHEN the response is a plan, THE Assistant_Turn SHALL show each plan card with its checklist, fee, deadline, source link with check date, offices with navigate links, call links, the read-aloud button where a Thai voice exists, and the "ส่งแผนเข้า LINE" link.
2. WHEN the response is an emergency, THE Assistant_Turn SHALL show the emergency panel with "โทร 191" and "โทร 1669" as the first content of that turn, and no plan cards.
3. IF a step fails, the stream ends without a result, or the request times out, THEN THE Assistant_Turn SHALL keep the earlier steps' output, show which step failed in plain Thai, and show the Fallback_Menu with six service buttons.
4. IF the Pipeline_Route returns status 429, THEN THE Chat_Page SHALL show a short Thai message asking the user to wait and try again.
5. THE Disclaimer_Footer SHALL show "ระบบนี้ช่วยวางแผนเท่านั้น ไม่ใช่เว็บไซต์ของหน่วยงานรัฐ และไม่ใช่ช่องทางรับแจ้งความ · ฉุกเฉินโทร 191" with 191 as a visible underlined `tel:191` link, and the existing secondary-sources notice and latest check date.

### Requirement 6: Speech input

**User Story:** As an older resident who finds typing Thai hard, I want to press one button and speak, so that I can tell my problem without typing.

#### Acceptance Criteria

1. THE Chat_Page SHALL tell the user, in visible text next to the Speak_Button and before first use, that the voice is sent to OpenAI's speech-to-text service to be turned into text and is sent to the app only after pressing send.
2. WHEN a user presses the Speak_Button, THE Chat_Page SHALL start recording, set `aria-pressed="true"`, change the visible text to "พูดจบแล้ว", and announce "กำลังอัดเสียง" through the Status_Region.
3. WHEN transcription finishes, THE Chat_Page SHALL put the text into the Composer field, move focus to the field, and wait for the user to press send.
4. IF the microphone is refused, missing, or nothing is heard, THEN THE Chat_Page SHALL say so in plain Thai through the Alert_Region and keep typing and the Suggestion_Cards available.
5. WHERE the browser does not support audio recording, THE Chat_Page SHALL hide the Speak_Button and keep the Composer and Suggestion_Cards.

### Requirement 7: Inclusive use

**User Story:** As any resident, including older people, screen reader and keyboard users, people with low vision, colour blindness or tremor, and people for whom Thai is a second language, I want one chat page that works for me, so that I can get my plan.

#### Acceptance Criteria

1. WHEN a user operates the Chat_Page with a keyboard only, THE Chat_Page SHALL make every action available in visual order and show the focused control, unobscured by the Composer.
2. THE Chat_Page SHALL contain exactly one Status_Region and one Alert_Region, both present and empty at first render.
3. WHEN an Assistant_Turn receives its result, THE Chat_Page SHALL announce one short line through the Status_Region (for example "ได้แผนแล้ว มี 3 ขั้น"), and SHALL put emergencies and failures in the Alert_Region, never a whole card.
4. WHEN the result is a question, a plan or an emergency, THE Chat_Page SHALL move focus once: to the first option button, the plan heading, or the "โทร 191" link.
5. WHEN a request or a transcription fails, THE Chat_Page SHALL keep everything the user typed.
6. WHEN the page is 320px wide or zoomed to 400%, at any Text_Size_Control size, THE Chat_Page SHALL fit all content in one column without horizontal scrolling and without clipped text.
7. THE Chat_Page SHALL give every interactive control a target of at least 48 by 48 CSS px with at least 8px between neighbours.
8. THE Chat_Page SHALL set all font sizes in `rem`, with body text at least 1.125rem.
9. THE Chat_Page SHALL meet a contrast of at least 4.5:1 for text and 3:1 for borders, icons and focus rings, using only tokens from `design/tokens.css` that pass `contrast.mjs`.
10. THE Chat_Page SHALL keep the visible focus outline on every control.
11. THE Chat_Page SHALL show every state (running, done, failed, urgent, selected) with an icon or word in addition to colour, and every icon SHALL be `aria-hidden` with a visible word beside it.
12. THE Chat_Page SHALL use native elements for every control (`<button>`, `<a href>`, form controls) with visible labels.
13. THE Chat_Page SHALL use only the `m-*` motion classes, honour `prefers-reduced-motion` and forced colours, and show nothing that moves on its own or on a timer.
14. THE Chat_Page SHALL need no dragging or swiping and set no time limit for the user.
15. THE Chat_Page SHALL set `<html lang="th">` and a unique Thai `<title>` that contains "ที่เดียว".
16. THE Chat_Page SHALL offer at least two ways for each task: type or speak, tap a Suggestion_Card or type, read or listen, call or use the non-voice channel, do it myself or send to family on LINE.

### Requirement 8: Design record

**User Story:** As the team, I want the design files to match the new look, so that the pitch and later work use the right rules.

#### Acceptance Criteria

1. WHEN the new palette is added, THE team SHALL record each new token in `design/tokens.css` with its contrast ratio and add each new pairing to `contrast.mjs`.
2. WHEN the redesign is done, THE `design/DESIGN.md` file SHALL describe the new palette and chat layout and list the Text_Size_Control in the "What we built" column of the groups table.
3. WHEN a feature is cut during the build, THE `design/DESIGN.md` groups table and the README SHALL drop the claim for that feature.
