---
inclusion: fileMatch
fileMatchPattern: ["**/*.tsx", "**/*.jsx", "**/*.css", "**/*.html", "**/*.vue", "**/*.svelte"]
---

# UI files

The visual direction is fixed. Do not choose a new palette or typefaces. Follow the `ui` skill.

- Tokens: #[[file:design/tokens.css]]
- How to use them: #[[file:design/DESIGN.md]]
- Motion classes: #[[file:design/motion.css]]

Import `design/tokens.css`, then `design/motion.css`, once in the global stylesheet. Components use the token variables only. No raw hex, no one-off sizes, no new colours. Use the `m-*` classes before writing new keyframes.

The rules that are most often missed:

- Dark panels use class `surface`; text inside them is `--on-surface`, never `--ink`.
- Orange text on the light page is `--accent-ink`, never `--accent`. Text on an orange fill is `--on-accent`, never white.
- One primary (orange) button per screen.
- `<html lang="th">`. Mono `t-label` is for Latin and numeric metadata only.
- Every surface that waits on the server has empty, loading, success, error and partial states.
- Each AI step is a visible row with its real output and real timing. No timer-driven progress.
- A failed state shows an icon and a word, not colour alone.
- Works at 375px and 1280px. Visible focus. Labels on inputs.
- Errors say what happened and what to do. Never show a raw error.
