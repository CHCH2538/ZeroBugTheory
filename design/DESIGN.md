# Design direction

Visual direction for the app. Adapted from the "Quantum Systems" DESIGN.md (a Neuform featured template by Meng To). The token values live in [tokens.css](tokens.css); this file says how to use them.

The source file describes a landing page and points to an HTML reference that is not in this repo. Only its token values are used here. Its hero, section rhythm and WebGL background are not reproduced.

## The look in one paragraph

A light grey page carrying near-black panels, with one hot orange accent. Type is Inter at medium weight, with small monospace labels for technical metadata. It reads as an instrument panel: quiet surfaces, one loud colour, numbers and timings set in mono.

## Colour rules

| Use | Token | Notes |
|---|---|---|
| Page background | `--bg` | |
| Text on the page | `--ink`, `--muted` | |
| Panels and cards | `--surface` | Dark. Add class `surface`. |
| Text inside panels | `--on-surface`, `--on-surface-muted` | Never `--ink` here. |
| Main action fill | `--accent` with `--on-accent` text | Dark text on orange. White text fails contrast at body size. |
| Orange text or link on the page | `--accent-ink` | Never `--accent` on `--bg`. |
| Orange text inside panels | `--accent` | |
| Dividers | `--line`, `--line-on-surface` | Decorative only. |
| Input and control borders | `--line-strong`, `--line-on-surface-strong` | |
| Input background on the page | `--field` | |
| Step succeeded, warning, failed | `--ok`, `--warn`, `--danger` in panels; the `-ink` versions on the page | |

- One accent. Orange marks the single main action and the step that is running. Do not use it for decoration.
- `--accent` and `--danger` are close in hue. A failed state always carries an icon and a word, never colour alone.
- Do not add colours. If a new role is needed, add a token to `tokens.css` first, add the pairing to `.kiro/skills/inclusive-design/scripts/contrast.mjs`, and run it.
- Under forced colours (Windows contrast themes) backgrounds and shadows are replaced. `tokens.css` gives `.surface` a system-colour border so panels keep their edge.

## Type rules

| Role | Class | Use |
|---|---|---|
| Display | `t-display` | The one headline result, such as a time range. At most once per screen. |
| Headings | `t-h1`, `t-h2`, `t-h3` | Screen title, zone titles, card titles. |
| Body | default, `t-body-lg` | Reading text. `t-body-lg` for the main answer. |
| Small | `t-small` | Hints and secondary detail. |
| Label | `t-label` | Monospace. Latin and numeric metadata only: ticket IDs, step timings, coordinates, model names. |

- Set `<html lang="th">`. The Thai line-heights in `tokens.css` depend on it.
- Put `lang="en"` on a Latin-only display line to get the tight 1.04 leading.
- Thai labels use the sans family automatically. JetBrains Mono has no Thai glyphs.
- No letter-spacing on Thai. No all-caps styling.
- Type sizes are in `rem`, so the user's browser text-size setting applies. Do not write px font sizes in components.

The three families are loaded with `next/font/google` in `src/app/layout.tsx`: Inter, IBM Plex Sans Thai (400, 500, 600) and JetBrains Mono.

## Layout rules

- One page, max width `--content-max`. Zones in reading order: input, AI steps, result.
- The input zone sits directly on the light page. The AI steps and the result sit in dark panels.
- Gap between panels `--gap`. Panel padding `--card-padding`.
- `--space-20` is for page-level bands only. Inside the tool use `--space-6` to `--space-12`.
- All corners use `--radius-card` or `--radius-control`. Pills (`--radius-pill`) are for status badges only.

## Components

- **Primary button:** `--accent` fill, `--on-accent` text, `--radius-control`, weight 600. One per screen.
- **Secondary button:** transparent, 1px `--line-strong` border (or `--line-on-surface-strong` in a panel).
- **Step row (in a panel):** mono `t-label` for timing and step number, sans for the step name, status badge as a pill, output below in `--on-surface-muted`.
- **Status badge:** pill, icon plus word, coloured with the status tokens.
- **Input:** `--field` background, 1px `--line-strong` border, visible label above.

## Motion

Motion is subtle and tied to real events. The ready-made classes are in [motion.css](motion.css); the rules for using them are in the Kiro `ui` skill.

- Timings: press 100ms, hover and colour 150ms, enter and expand 250ms, the result reveal 400ms. Nothing longer.
- Everything eases out. No ease-in.
- Elements travel 6px and fade. Nothing scales from zero.
- The running step pulses, a finished step draws a check mark, a failed step shakes once, the result is the one larger reveal.
- Hover changes colour or border, never position.
- No scroll-triggered reveals, parallax, or looping decoration.
- No WebGL or canvas background. The source template has one; in a tool it costs build time and competes with the result.
- Under `prefers-reduced-motion`, fades stay and movement is removed. Both CSS files handle this.

## Using the tokens with Tailwind

The mapping is already in `src/app/globals.css`. It imports `tokens.css` and `motion.css`, points `--font-sans` and `--font-mono` at the fonts loaded in `src/app/layout.tsx`, and exposes every colour token as a Tailwind colour:

- `bg-page`, `bg-surface`, `bg-field`, `bg-accent`
- `text-ink`, `text-muted`, `text-on-surface`, `text-on-surface-muted`, `text-on-accent`, `text-accent-ink`
- `border-line`, `border-line-strong`, `border-line-on-surface`
- `text-ok`, `text-warn`, `text-danger` and the `-ink` versions

Spacing, radius and type sizes are used through the variables, for example `p-[var(--space-6)]` and `rounded-[var(--radius-control)]`, or through the `t-*` and `surface` classes.

## What the source did not provide

These were added here and are marked `[derived]` in `tokens.css`: text colours for dark panels, an accent safe for text on the light page, status colours, stronger borders, the heading sizes between 64px and 16px, Thai font and line-heights, shadow, motion timings, focus rings.
