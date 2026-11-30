# Testing accessibility and inclusion

Automated checks find roughly a third to a half of real problems. The rest needs a keyboard, a screen reader and a zoomed browser. Budget: about 5 minutes for the manual pass.

## Automated (the agent runs these)

```bash
# 1. Contrast of every token pairing (exits 1 on a failure)
node .kiro/skills/inclusive-design/scripts/contrast.mjs

# 2. JSX accessibility lint (eslint-plugin-jsx-a11y recommended rules, enabled in eslint.config.mjs)
npx eslint src

# 3. Patterns lint cannot see. Each line should print nothing.
grep -rnE "outline-none|outline:\s*(none|0)\b" src design | head
grep -rnE "<(div|span|li|p)[^>]*onClick" src | head
grep -rnE "tabIndex=\{?[\"']?[1-9]" src | head
grep -rnE "maximumScale|userScalable|user-scalable|maximum-scale" src | head
grep -rnE "font-size:\s*[0-9.]+px|text-\[[0-9.]+px\]" src | head

# 4. Live regions. Expect exactly 2: one role="status", one role="alert". No role="log", no aria-live.
grep -rnoE "role=\"(log|alert|status)\"|aria-live" src | wc -l

# 5. Speech is never sent without the user pressing send. Should print nothing.
grep -rnE "onresult[^\n]*(send|submit|fetch)\(" src | head
```

What each grep catches:

| Line | Problem |
|---|---|
| `outline-none` | Focus ring removed (SC 2.4.7). Use the token outline, or `outline-hidden`. |
| `onClick` on a non-control | Not reachable by keyboard, no role (SC 2.1.1, 4.1.2). Use `<button>`. |
| positive `tabIndex` | Breaks focus order (SC 2.4.3). |
| `maximumScale` / `userScalable` | Blocks pinch zoom (SC 1.4.4). |
| px font sizes | Ignore the user's text-size setting. Use the `t-*` classes or `rem`. |
| live region count | More than two regions means competing announcements. |

If a browser tool is available, also run axe-core, which is already installed:

```js
// In the page's DevTools console: paste the contents of node_modules/axe-core/axe.min.js, then:
const r = await axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] });
console.table(r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })));
```

Run it three times: on the home screen, after D1 with every step panel open, and on the D2 urgent card. Lighthouse Accessibility should also be at least 90 (spec target); a high score does not replace the manual passes.

## Manual (a person runs these; the agent writes "not run" if it cannot)

### Keyboard only (unplug the mouse)

Play D1 fully:

1. Tab from the address bar. Every focused control has a visible ring and is never hidden behind the message box.
2. Type the D1 sentence, send with Enter. Focus stays put while "กำลังคิด…" shows.
3. The question arrives: focus is on its first option. Choose "ถูกขโมย" with Enter.
4. Press "ใช้ตำแหน่งปัจจุบัน" or "ตำแหน่งจำลอง". The plan arrives: focus is on the "แผนของคุณ" heading.
5. Tick checklist items with Space. Open and close a step row's output with Enter; when closed, Tab skips it.
6. Reach the navigate, call and LINE links with Tab. Shift+Tab goes back. Nothing traps focus.
7. Play D3 (emergency): focus lands on "โทร 191".

### Screen reader (macOS VoiceOver, on the demo laptop)

- Start and stop: Cmd+F5. VO key = Ctrl+Option.
- If Thai is read with an English voice: System Settings, Accessibility, Spoken Content, System voice, Manage Voices, add the Thai voice (Kanya).
- Rotor: VO+U. Check the headings list shows h1, the three zone h2s and one h3 per step. Check the form controls list shows every field by its Thai label.

Listen for:

Play D1 without looking at the screen (spec test). Listen for:

1. The message box reads its label and hint.
2. After sending, "กำลังคิด…" is read once.
3. Each AI reply is read as one short line. A whole checklist is never read out unasked. Reading the conversation, each turn starts with "คุณ:" or "ผู้ช่วย:".
4. The question's options are reachable and read as buttons.
5. Focus lands on "แผนของคุณ"; card headings read "ขั้นที่ 1 จาก 2: …"; checkboxes read their label and state.
6. Phone numbers are read as call links with the number.
7. The D3 emergency is read immediately and focus is on the 191 link.
8. Nothing is read twice, and nothing chatters while text is typed.

Then once on the demo phone: iOS VoiceOver or Android TalkBack, D1 end to end.

### Speech (A1, A2), on the demo phone and laptop

1. Before the first mic press, the line saying speech is sent away to become text is visible.
2. Say the D4 sentence. Text appears in the box and is not sent until "ส่ง" is pressed.
3. Deny microphone permission once: a message in words appears, typing still works.
4. Stay silent: "ไม่ได้ยินเสียง…" appears.
5. Press "อ่านออกเสียง" on a plan: Thai voice, hotlines read digit by digit, units in words. "หยุดอ่าน" stops it. A new reply stops it.
6. On a browser without a Thai voice or speech API, the buttons are hidden and nothing else breaks.

### Zoom, text size, spacing

1. Browser zoom 200%: all text larger, nothing cut off or overlapping (SC 1.4.4).
2. Browser zoom 400% at 1280px wide (same as 320px wide): one column, no horizontal scrolling (SC 1.4.10).
3. Chrome Settings, Appearance, Font size "Very large": text grows (the tokens are `rem`).
4. Text spacing: paste in DevTools, then check nothing is clipped (SC 1.4.12):
   ```css
   * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
   p { margin-bottom: 2em !important; }
   ```

### User settings (Chrome DevTools, Cmd+Shift+P, then type the name)

| Command | Check |
|---|---|
| "Emulate CSS prefers-reduced-motion: reduce" | Nothing slides, shakes or spins. Fades remain. Everything still works. |
| "Emulate CSS forced-colors: active" | Dark panels keep a visible border. Focus ring visible. Status still readable as words. Icons visible. |
| "Emulate vision deficiency: Protanopia / Deuteranopia / Achromatopsia" | The D2 urgent card is still clearly urgent (icon, "ด่วน", border). Step states told apart by icon and word. |
| "Emulate vision deficiency: Blurred vision" | The primary button and the result are still findable. |

### Situational checks (the persona spectrum, 2 minutes)

- **One thumb, phone width:** play D1 holding the phone in one hand. The send button and the options are reachable; no two targets are so close that a thumb hits both.
- **Caregiver:** play D4 ("บัตรประชาชนยายหาย"). The plan is about the grandmother's card, and the LINE text reads well on its own.
- **Bright sun:** turn screen brightness to minimum. The result and the button are still readable.
- **Slow network:** DevTools Network "Slow 4G". "กำลังคิด…" shows; at 15 seconds the big-button menu appears with a reason; the typed text is still there.
- **Interrupted:** start a conversation, switch tabs for a minute, come back. Nothing was lost.
- **Plain language:** read the result aloud. Could a 12-year-old or a tired older resident act on it? If not, fix the prompt, not the screen.
- **Unusual input:** send D1 in Isan or southern dialect, with heavy typos, and in Thai mixed with English. Each gets the same service.

## Report lines (added to the `verify-before-done` report)

```
A11y auto:  pass | fail (<which check>)
A11y keys:  pass | fail | not run (<why>)
A11y SR:    pass | fail | not run (<why>)
A11y zoom:  pass | fail | not run (<why>)
A11y voice: pass | fail | not run (<why>)
```
