// Fill place_id / lat / lng in catalog/offices.csv using Google Places API (New) Text Search.
//
// Usage:
//   GOOGLE_MAPS_SERVER_KEY=... node scripts/geocode.mjs            # only rows missing lat/lng
//   GOOGLE_MAPS_SERVER_KEY=... node scripts/geocode.mjs --all      # re-geocode every row
//
// Use a SERVER key restricted to Places API (never the browser key).
// Results go to catalog/offices.csv and a review file catalog/geocode_review.csv.
// Check the review file by eye before the demo: the first search hit is not always the right office.
// Check the Google Maps Platform Terms for how long you may keep lat/lng; place_id may be stored.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CSV_PATH = join(ROOT, "catalog", "offices.csv");
const REVIEW_PATH = join(ROOT, "catalog", "geocode_review.csv");
const KEY = process.env.GOOGLE_MAPS_SERVER_KEY;
const ALL = process.argv.includes("--all");
const BANGKOK = { latitude: 13.7563, longitude: 100.5018 };

if (!KEY) {
  console.error("Set GOOGLE_MAPS_SERVER_KEY");
  process.exit(1);
}

// Minimal RFC 4180 CSV parse / serialize (no dependency).
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...data] = rows;
  return { header, data: data.map(r => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""]))) };
}
const esc = v => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const toCsv = (header, rows) => [header.join(","), ...rows.map(r => header.map(h => esc(r[h] ?? "")).join(","))].join("\n") + "\n";

async function search(query) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": KEY,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location",
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: "th",
      regionCode: "TH",
      locationBias: { circle: { center: BANGKOK, radius: 50000 } },
      pageSize: 1,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json.places?.[0] ?? null;
}

const { header, data } = parseCsv(readFileSync(CSV_PATH, "utf8"));
const review = [];
let done = 0, missed = 0;

for (const row of data) {
  if (!ALL && row.lat && row.lng) continue;
  try {
    const p = await search(row.place_query);
    if (p?.location) {
      row.place_id = p.id;
      row.lat = p.location.latitude.toFixed(6);
      row.lng = p.location.longitude.toFixed(6);
      review.push({ id: row.id, expected: row.name, google_name: p.displayName?.text ?? "", google_address: p.formattedAddress ?? "", lat: row.lat, lng: row.lng });
      done++;
    } else {
      review.push({ id: row.id, expected: row.name, google_name: "NOT FOUND", google_address: "", lat: "", lng: "" });
      missed++;
    }
  } catch (e) {
    console.error(`${row.id}: ${e.message}`); // no key or response body in logs
    missed++;
  }
  await new Promise(r => setTimeout(r, 120)); // stay well under QPS limits
}

writeFileSync(CSV_PATH, toCsv(header, data));
writeFileSync(REVIEW_PATH, toCsv(["id", "expected", "google_name", "google_address", "lat", "lng"], review));
console.log(`geocoded=${done} missed=${missed}. Review ${REVIEW_PATH}, then run: python3 scripts/build_seed.py`);
