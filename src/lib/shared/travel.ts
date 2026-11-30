// 19.1 km/h: TomTom Traffic Index, Bangkok average speed (source in README).
export const BANGKOK_KMH = 19.1;

// Rounds up so the shown time never under-counts.
export function minutesFor(km: number): number {
  return Math.ceil((km / BANGKOK_KMH) * 60);
}

export function formatFormula(km: number): string {
  return `${km.toFixed(1)} กม. ÷ ${BANGKOK_KMH} กม./ชม. ≈ ${minutesFor(km)} นาที`;
}
