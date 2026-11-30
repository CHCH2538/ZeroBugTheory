// Load /data into Supabase. Run: node --env-file=.env.local scripts/load-catalog.mjs
// Prints row counts only. Never prints an env value.
import { readFileSync } from "node:fs";
import * as z from "zod";
import { createClient } from "@supabase/supabase-js";

// shortcut: enums duplicated from src/lib/pipeline/schema.ts because .mjs cannot import .ts; keep in sync.
const conditionSchema = z.enum([
  "lost_bank_card", "lost_phone", "lost_id_card", "has_photo_id", "no_photo_id", "has_police_report",
  "expired_long", "expired_lte_1y_or_not_expired", "expired_gt_1y", "owner_not_present",
]);
const serviceIdSchema = z.enum(["police_report_theft", "id_card_lost", "online_fraud", "id_card_expired", "dl_renew_5y", "move_house"]);
const nn = (s) => s.nullable().optional().transform((v) => v ?? null);

const agencySchema = z.object({
  id: z.string(), name: z.string(),
  type: z.enum(["district_office", "express_point", "police_station", "online_channel", "hotline", "transport_office"]),
  parent: nn(z.string()), hotline: nn(z.string()), website: nn(z.string()), notes: nn(z.string()),
});
const hotlineSchema = z.object({
  number: z.string(), name: z.string(), use_when: nn(z.string()), emergency: z.boolean(), source: nn(z.string()),
});
const serviceSchema = z.object({
  id: serviceIdSchema, name: z.string(), agency_id: z.string(),
  alt_agency_ids: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  example_utterances: z.array(z.string()).default([]),
  office_rule: z.enum(["jurisdiction_of_incident", "any_office", "district_of_destination", "online_first"]),
  office_rule_note: nn(z.string()),
  online: z.object({ available: z.union([z.boolean(), z.literal("partial")]), note: nn(z.string()), url: nn(z.string()) }),
  booking: nn(z.object({ name: z.string(), note: nn(z.string()) })),
  open_hours: nn(z.string()),
  fee_thb: nn(z.union([z.number(), z.object({ car: z.number(), motorcycle: z.number() })])),
  fee_note: nn(z.string()),
  est_minutes_at_office: nn(z.number()),
  deadline: nn(z.string()),
  reminder_rules: nn(z.array(z.object({ days_before_expiry: z.number().optional(), days_after_expiry: z.number().optional() }))),
  eligibility_rules: nn(z.array(z.object({ condition: conditionSchema, text: z.string(), verify: z.boolean().optional() }))),
  pre_steps: z.array(z.object({ text: z.string(), condition: nn(conditionSchema) })),
  documents: z.array(z.object({ text: z.string(), required: z.boolean(), condition: nn(conditionSchema) })),
  info_to_remember: z.array(z.string()),
  steps: z.array(z.string()),
  next_services: z.array(z.object({ service_id: serviceIdSchema, condition: nn(conditionSchema) })).default([]),
  sources: z.array(z.string()),
  verified_level: z.string(),
  last_verified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
const bool = z.enum(["true", "false"]).transform((v) => v === "true");
const emptyNull = z.string().transform((v) => (v === "" ? null : v));
const coord = (min, max) =>
  z.string().transform((v) => (v === "" ? null : Number(v))).pipe(z.number().min(min).max(max).nullable());
const officeSchema = z.object({
  id: z.string().min(1), agency_id: z.string(), name: z.string(),
  division: emptyNull, district: emptyNull, address: emptyNull, phone: emptyNull, hours_text: emptyNull,
  place_query: z.string(), place_id: emptyNull,
  lat: coord(-90, 90), lng: coord(-180, 180),
  list_verified: bool, contact_verified: bool, source_url: emptyNull, notes: emptyNull,
});

// Minimal RFC 4180 parser (quoted fields, escaped quotes).
function parseCsv(text) {
  const rows = []; let row = []; let f = ""; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
    else if (c !== "\r") f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows;
}

function parseAll(schema, items, label, idOf) {
  return items.map((item, i) => {
    const r = schema.safeParse(item);
    if (!r.success) {
      console.error(`Row failed in ${label}: ${idOf(item) ?? `#${i}`}: ${r.error.issues[0].path.join(".")} ${r.error.issues[0].message}`);
      process.exit(1);
    }
    return r.data;
  });
}

const readJson = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
const csv = parseCsv(readFileSync(new URL("../data/offices.csv", import.meta.url), "utf8"));
const header = csv[0];
const officeRaw = csv.slice(1).filter((r) => r.length > 1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));

const agencies = parseAll(agencySchema, readJson("agencies.json"), "agencies", (x) => x.id);
const hotlines = parseAll(hotlineSchema, readJson("hotlines.json"), "hotlines", (x) => x.number);
const servicesRaw = parseAll(serviceSchema, readJson("services.json"), "services", (x) => x.id);
const offices = parseAll(officeSchema, officeRaw, "offices", (x) => x.id);

// Item_Ids: <service_id>.<list_name>[<index>]
const withIds = (sid, list, items) =>
  items.map((it, i) => ({ item_id: `${sid}.${list}[${i}]`, ...(typeof it === "string" ? { text: it } : it) }));
const services = servicesRaw.map(({ next_services, ...s }) => ({
  ...s,
  pre_steps: withIds(s.id, "pre_steps", s.pre_steps),
  documents: withIds(s.id, "documents", s.documents),
  info_to_remember: withIds(s.id, "info_to_remember", s.info_to_remember),
  steps: withIds(s.id, "steps", s.steps),
}));
const links = servicesRaw.flatMap((s) =>
  s.next_services.map((n) => ({ from_service_id: s.id, to_service_id: n.service_id, condition: n.condition })),
);

const agencyIds = new Set(agencies.map((a) => a.id));
for (const o of offices) {
  if (!agencyIds.has(o.agency_id)) { console.error(`Office ${o.id} has unknown agency ${o.agency_id}`); process.exit(1); }
}

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
async function upsert(table, rows, onConflict) {
  const { error } = await sb.from(table).upsert(rows, { onConflict });
  if (error) { console.error(`Upsert failed on ${table}: ${error.message}`); process.exit(1); }
  console.log(`${table}: ${rows.length}`);
}
await upsert("agencies", agencies, "id");
await upsert("hotlines", hotlines, "number");
await upsert("services", services, "id");
await upsert("service_links", links, "from_service_id,to_service_id");
await upsert("offices", offices, "id");
