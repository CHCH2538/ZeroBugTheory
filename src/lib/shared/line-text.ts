// Must match the prefix in links.ts buildLineShareUrl.
const LINE_PREFIX = "https://line.me/R/msg/text/?";

// Keeps whole lines only, then the navigate link last, so the whole encoded share URL stays within maxLen.
// Thai text grows about 9x when percent-encoded, so the limit is checked on the encoded form.
export function cutToFit(lines: string[], navUrl: string, maxLen = 2000): string {
  const enc = (s: string) => encodeURIComponent(s).length;
  const reserve = LINE_PREFIX.length + (navUrl ? enc("\n" + navUrl) : 0);
  let out = "";
  for (const line of lines) {
    const next = out ? `${out}\n${line}` : line;
    if (enc(next) + reserve > maxLen) break;
    out = next;
  }
  return navUrl ? (out ? `${out}\n${navUrl}` : navUrl) : out;
}
