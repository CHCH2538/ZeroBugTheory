// Keeps whole lines only, then the navigate link last, within LINE's 2000-character limit.
export function cutToFit(lines: string[], navUrl: string, maxLen = 2000): string {
  let out = "";
  const reserve = navUrl.length + 1;
  for (const line of lines) {
    const next = out ? `${out}\n${line}` : line;
    if (next.length + reserve > maxLen) break;
    out = next;
  }
  return navUrl ? (out ? `${out}\n${navUrl}` : navUrl) : out;
}
