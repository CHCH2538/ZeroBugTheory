// Checks every colour pairing the design uses against WCAG 2.2 contrast minimums.
// Run: node .kiro/skills/inclusive-design/scripts/contrast.mjs
// Exits 1 if any pair fails. Add a row to PAIRS whenever a token or a new pairing is added.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const tokensPath = fileURLToPath(new URL("../../../../design/tokens.css", import.meta.url));
const css = readFileSync(tokensPath, "utf8");
const hex = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2]]));

// [foreground, background, minimum ratio, where it is used]
// 4.5 = body text (SC 1.4.3). 3 = control borders, focus rings, icons and large text (SC 1.4.11, 1.4.3).
const PAIRS = [
  ["ink", "bg", 4.5, "text on the page"],
  ["muted", "bg", 4.5, "secondary text on the page"],
  ["ink", "field", 4.5, "text typed into an input"],
  ["muted", "field", 4.5, "hint or placeholder inside an input"],
  ["accent-ink", "bg", 4.5, "green text or link on the page"],
  ["ok-ink", "bg", 4.5, "success text on the page"],
  ["warn-ink", "bg", 4.5, "warning text on the page"],
  ["danger-ink", "bg", 4.5, "error text on the page"],
  ["danger-ink", "field", 4.5, "error text next to an input"],
  ["on-surface", "surface", 4.5, "text in a dark panel"],
  ["on-surface-muted", "surface", 4.5, "secondary text in a dark panel"],
  ["accent", "surface", 4.5, "green text in a card"],
  ["ok", "surface", 4.5, "success badge in a dark panel"],
  ["warn", "surface", 4.5, "warning badge in a dark panel"],
  ["danger", "surface", 4.5, "failed badge in a dark panel"],
  ["on-accent", "accent", 4.5, "label on the primary button"],
  ["line-strong", "bg", 3, "control border on the page"],
  ["line-strong", "field", 3, "input border against its own fill"],
  ["line-on-surface-strong", "surface", 3, "control border in a dark panel"],
  ["ink", "bg", 3, "focus ring on the page"],
  ["accent", "surface", 3, "focus ring in a dark panel"],
  ["accent", "surface", 3, "green border in a card"],
  ["ink", "bg", 4.5, "user's own chat bubble text on the page"],
  ["ink", "accent-soft", 4.5, "selected text-size button"],
  ["accent", "accent-soft", 3, "selected text-size button border"],
  ["ink", "notice-bg", 4.5, "footer notice text"],
  ["accent-ink", "notice-bg", 4.5, "191 link in the footer notice"],
  ["danger", "surface", 3, "urgent card border"],
  ["accent", "bg", 3, "primary button fill against the page"],
  ["on-accent", "accent", 4.5, "label on the big speak button"],
];

const luminance = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Self-check of the formula against known values: black on white is 21:1, a colour on itself is 1:1.
console.assert(Math.abs(ratio("#000000", "#ffffff") - 21) < 0.01, "contrast formula is wrong");
console.assert(Math.abs(ratio("#777777", "#777777") - 1) < 0.01, "contrast formula is wrong");

let failed = 0;
for (const [fg, bg, min, use] of PAIRS) {
  if (!hex[fg] || !hex[bg]) {
    console.log(`MISSING  --${fg} or --${bg} is not a 6-digit hex in tokens.css (${use})`);
    failed++;
    continue;
  }
  const r = ratio(hex[fg], hex[bg]);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? "pass" : "FAIL"}  ${r.toFixed(2).padStart(5)}:1  needs ${min}:1  --${fg} on --${bg}  (${use})`);
}
console.log(failed ? `\n${failed} pair(s) fail.` : "\nAll pairs pass.");
process.exit(failed ? 1 : 0);
