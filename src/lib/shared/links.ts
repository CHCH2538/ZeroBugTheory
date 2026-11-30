export function buildMapsUrl(lat: number, lng: number): string {
  const q = new URLSearchParams({ api: "1", destination: `${lat},${lng}` });
  return `https://www.google.com/maps/dir/?${q}`;
}

export function buildCalendarUrl(p: { title: string; location: string; details: string }): string {
  const q = new URLSearchParams({ action: "TEMPLATE", text: p.title, location: p.location, details: p.details });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function buildLineShareUrl(text: string): string {
  return `https://line.me/R/msg/text/?${encodeURIComponent(text)}`;
}
