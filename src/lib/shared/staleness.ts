const DAY_MS = 86_400_000;

export function needsReview(lastVerified: string, now: Date): boolean {
  const t = Date.parse(lastVerified);
  return Number.isNaN(t) || (now.getTime() - t) / DAY_MS > 90;
}
