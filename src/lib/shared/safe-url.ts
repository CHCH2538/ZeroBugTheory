// Only http(s) links from stored data become href values.
export function safeHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}
// Keeps digits and a leading plus so the tel: target is valid. Null when there is no digit.
export function telHref(phone: string | null): string | null {
  if (!phone) return null;
  const first = phone.split(",")[0].replace(/[^\d+]/g, "");
  return /\d/.test(first) ? `tel:${first}` : null;
}
