export const MASK = "[ปิดบังเลข]";

// Any run of 9+ digits (spaces or dashes between digits allowed): ID card, phone, bank account.
// shortcut: digits only, spelled-out numbers are not caught; upgrade if the demo needs it.
const SENSITIVE = /\d(?:[ -]?\d){8,}/g;

export function maskSensitive(text: string): { text: string; count: number } {
  let count = 0;
  const out = text.replace(SENSITIVE, () => {
    count += 1;
    return MASK;
  });
  return { text: out, count };
}
