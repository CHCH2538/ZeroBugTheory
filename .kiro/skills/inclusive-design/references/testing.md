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
grep -rnE "capture=" src | head
grep -rnE "font-size:\s*[0-9.]+px|text-\[[0-9.]+px\]" src | head

# 4. Live regions. Expect exactly 2: one role="status", one role="alert".
grep -rnoE "role=\"(alert|status)\"|aria-live" src | wc -l
```

What each grep catches:

| Line | Problem |
|---|---|
| `outline-none` | Focus ring removed (SC 2.4.7). Use the token outline, or `outline-hidden`. |
| `onClick` on a non-control | Not reachable by keyboard, no role (SC 2.1.1, 4.1.2). Use `<button>`. |
| positive `tabIndex` | Breaks focus order (SC 2.4.3). |
| `maximumScale` / `userScalable` | Blocks pinch zoom (SC 1.4.4). |
| `capture=` | Forces the camera, removes the gallery choice. |
| px font sizes | Ignore the user's text-size setting. Use the `t-*` classes or `rem`. |
| live region count | More than two regions means competing announcements. |

If a browser tool is available, also run axe-core, which is already installed:

```js
// In the page's DevTools console: paste the contents of node_modules/axe-core/axe.min.js, then:
const r = await axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] });
console.table(r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })));
```

Run it twice: on the empty screen, and after a full run with every step output expanded.

## Manual (a person runs these; the agent writes "not run" if it cannot)

### Keyboard only (unplug the mouse)

1. Tab from the address bar. Focus lands on the first input. Every focused control has a visible ring.
2. Load an example with Enter. Choose a photo with Space or Enter on the file control.
3. Submit with Enter. Focus stays on the button while steps run (it is `aria-disabled`, not `disabled`).
4. When the result arrives, focus is on the result heading. Tab continues into the result.
5. Open and close a step's output with Enter and Space. When closed, Tab skips its content.
6. Shift+Tab goes back through everything in reverse. Nothing traps focus. No focused control is hidden behind anything.

### Screen reader (macOS VoiceOver, on the demo laptop)

- Start and stop: Cmd+F5. VO key = Ctrl+Option.
- If Thai is read with an English voice: System Settings, Accessibility, Spoken Content, System voice, Manage Voices, add the Thai voice (Kanya).
- Rotor: VO+U. Check the headings list shows h1, the three zone h2s and one h3 per step. Check the form controls list shows every field by its Thai label.

Listen for:

1. Each field reads its label, its hint, and any error.
2. Pressing submit announces that the run started.
3. Each finished step is announced once, briefly, with "ขั้นที่ N จาก M".
4. A failed step is announced immediately.
5. The result is announced and focus lands on its heading.
6. Latin IDs and model names switch to an English voice (they have `lang="en"`).
7. Nothing is read twice, and nothing chatters while text is typed.

Mobile check if time allows: iOS VoiceOver (triple-click side button if set up) or Android TalkBack, swipe through the page once.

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
| "Emulate vision deficiency: Protanopia / Deuteranopia / Achromatopsia" | Done, failed and running are still told apart by icon and word. |
| "Emulate vision deficiency: Blurred vision" | The primary button and the result are still findable. |

### Situational checks (the persona spectrum, 2 minutes)

- **One thumb, phone width:** complete a report holding the phone in one hand. The primary button is reachable; no two targets are so close that a thumb hits both.
- **Bright sun:** turn screen brightness to minimum. The result and the button are still readable.
- **Slow network:** DevTools Network "Slow 4G". The step rows show progress; nothing looks frozen; a slow step does not look failed.
- **Interrupted:** start a report, switch tabs for a minute, come back. Nothing was lost.
- **Plain language:** read the result aloud. Could a 12-year-old or a tired older resident act on it? If not, fix the prompt, not the screen.
- **Unusual input:** submit Isan or southern dialect, a typo-heavy sentence, Thai mixed with English, and a sentence in English. Each is understood and none is treated as less serious.

## Report lines (added to the `verify-before-done` report)

```
A11y auto:  pass | fail (<which check>)
A11y keys:  pass | fail | not run (<why>)
A11y SR:    pass | fail | not run (<why>)
A11y zoom:  pass | fail | not run (<why>)
```
