// Run once: node --experimental-strip-types scripts/selfcheck.ts
// shortcut: hand-picked cases, not a test suite.
import assert from "node:assert/strict";
import { distanceKm } from "../src/lib/shared/haversine.ts";
import { minutesFor } from "../src/lib/shared/travel.ts";
import { buildCalendarUrl, buildMapsUrl } from "../src/lib/shared/links.ts";
import { cutToFit } from "../src/lib/shared/line-text.ts";
import { maskSensitive } from "../src/lib/shared/mask.ts";
import { needsReview } from "../src/lib/shared/staleness.ts";
import { makeItemId, parseItemId } from "../src/lib/shared/item-id.ts";

// P1 travel
for (const km of [0, 0.1, 1, 3.2, 19.1, 50.7]) assert.ok((minutesFor(km) * 19.1) / 60 >= km - 1e-9);
assert.ok(minutesFor(2) <= minutesFor(3));
// P2 haversine
const a = { lat: 13.7456, lng: 100.5347 }, b = { lat: 13.7377, lng: 100.5603 };
assert.equal(distanceKm(a, b), distanceKm(b, a));
assert.equal(distanceKm(a, a), 0);
assert.ok(distanceKm(a, b) > 2 && distanceKm(a, b) < 4);
// P3 links
const u = new URL(buildMapsUrl(13.7456, 100.5347));
assert.equal(u.searchParams.get("destination"), "13.7456,100.5347");
const c = new URL(buildCalendarUrl({ title: "a&b=c#d ไทย", location: "x&y", details: "1\n2=3" }));
assert.equal(c.searchParams.get("text"), "a&b=c#d ไทย");
assert.equal(c.searchParams.get("details"), "1\n2=3");
// P4 line text
const lines = Array.from({ length: 300 }, (_, i) => `บรรทัดที่ ${i} ${"ก".repeat(20)}`);
const nav = buildMapsUrl(13.7, 100.5);
const t = cutToFit(lines, nav);
assert.ok(t.length <= 2000 && t.endsWith(nav));
assert.ok(t.split("\n").slice(0, -1).every((l) => lines.includes(l)));
// P5 mask
const m = maskSensitive("บัตร 1-2345-67890-12-3 โทร 081 234 5678 โอน 5,000");
assert.equal(m.count, 2);
assert.ok(!/\d{4,}/.test(m.text.replace("5,000", "")));
assert.equal(maskSensitive(m.text).text, m.text);
// P6 staleness
const d0 = new Date("2026-11-30");
assert.equal(needsReview("2026-09-01", d0), false); // 90 days
assert.equal(needsReview("2026-08-31", d0), true); // 91 days
// P7 item id
assert.deepEqual(parseItemId(makeItemId("id_card_lost", "steps", 2)), { serviceId: "id_card_lost", listName: "steps", index: 2 });
console.log("selfcheck ok");
