import "server-only";
import * as z from "zod";

// Values copied from data/services.json (ids) and from every `condition` field in it.
export const serviceIdSchema = z.enum([
  "police_report_theft",
  "id_card_lost",
  "online_fraud",
  "id_card_expired",
  "dl_renew_5y",
  "move_house",
]);
export type ServiceId = z.infer<typeof serviceIdSchema>;

export const conditionSchema = z.enum([
  "lost_bank_card",
  "lost_phone",
  "lost_id_card",
  "has_photo_id",
  "no_photo_id",
  "has_police_report",
  "expired_long",
  "expired_lte_1y_or_not_expired",
  "expired_gt_1y",
  "owner_not_present",
]);
export type Condition = z.infer<typeof conditionSchema>;

// ---------- Input ----------
export const pipelineInputSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(500),
      }),
    )
    .min(1)
    .max(10)
    // zod 4 still runs refine after .min(1) fails, so an empty list must not throw here.
    .refine((m) => m[0]?.role === "user" && m.at(-1)?.role === "user", "first and last message must be from the user"),
  // Set by the fallback menu (F10): skips Understand and goes straight to Retrieve.
  serviceId: serviceIdSchema.optional(),
});
export type PipelineInput = z.infer<typeof pipelineInputSchema>;

// ---------- Catalog rows (as stored in Supabase, snake_case like the data files) ----------
// The load script stores Item_Ids as `item_id` inside the JSON arrays; parsing maps them to `itemId`.
const toItemId = <T extends { item_id: string }>({ item_id, ...rest }: T) => ({ itemId: item_id, ...rest });
const listItem = { item_id: z.string(), text: z.string() };
export const serviceRowSchema = z.object({
  id: serviceIdSchema,
  name: z.string(),
  agency_id: z.string(),
  alt_agency_ids: z.array(z.string()),
  office_rule: z.enum(["jurisdiction_of_incident", "any_office", "district_of_destination", "online_first"]),
  online: z.object({
    available: z.union([z.boolean(), z.literal("partial")]),
    note: z.string().nullable(),
    url: z.string().nullable(),
  }),
  open_hours: z.string().nullable(),
  fee_thb: z.union([z.number(), z.object({ car: z.number(), motorcycle: z.number() })]).nullable(),
  fee_note: z.string().nullable(),
  deadline: z.string().nullable(),
  pre_steps: z.array(z.object({ ...listItem, condition: conditionSchema.nullable() }).transform(toItemId)),
  documents: z.array(
    z.object({ ...listItem, required: z.boolean(), condition: conditionSchema.nullable() }).transform(toItemId),
  ),
  steps: z.array(z.object(listItem).transform(toItemId)),
  eligibility_rules: z
    .array(z.object({ condition: conditionSchema, text: z.string(), verify: z.boolean().optional() }))
    .nullable(),
  sources: z.array(z.string()),
  verified_level: z.string(),
  last_verified: z.string(),
});
export type ServiceRow = z.infer<typeof serviceRowSchema>;

export const officeSchema = z.object({
  id: z.string(),
  agency_id: z.string(),
  name: z.string(),
  district: z.string().nullable(),
  phone: z.string().nullable(),
  hours_text: z.string().nullable(),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  list_verified: z.boolean(),
  contact_verified: z.boolean(),
  source_url: z.string().nullable(),
});
export type Office = z.infer<typeof officeSchema>;

export const hotlineSchema = z.object({
  number: z.string(),
  name: z.string(),
  use_when: z.string().nullable(),
  emergency: z.boolean(),
  source: z.string().nullable(),
});
export type Hotline = z.infer<typeof hotlineSchema>;

export const serviceLinkSchema = z.object({
  from_service_id: serviceIdSchema,
  to_service_id: serviceIdSchema,
  condition: conditionSchema.nullable(),
});
export type ServiceLink = z.infer<typeof serviceLinkSchema>;

// ---------- Step outputs ----------
export const preProcessOutputSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() })),
  maskedCount: z.number(),
  emergency: z.boolean(),
});
export type PreProcessOutput = z.infer<typeof preProcessOutputSchema>;

// Flat shape for the model (one object, no unions); `kind` picks which fields count.
export const understandModelSchema = z.object({
  kind: z.enum(["plan", "question", "unsupported", "emergency"]),
  service_ids: z.array(serviceIdSchema).max(2),
  conditions: z.array(conditionSchema).max(10),
  question: z.string().max(120),
  options: z.array(z.string().max(40)).max(4),
  message: z.string().max(200),
});
export type UnderstandModelOutput = z.infer<typeof understandModelSchema>;

export const understandOutputSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("plan"), serviceIds: z.array(serviceIdSchema).min(1), conditions: z.array(conditionSchema) }),
  z.object({ kind: z.literal("question"), question: z.string(), options: z.array(z.string()).min(2).max(4) }),
  z.object({ kind: z.literal("unsupported"), message: z.string() }),
  z.object({ kind: z.literal("emergency") }),
]);
export type UnderstandOutput = z.infer<typeof understandOutputSchema>;

export const retrievedSchema = z.object({
  services: z.array(
    z.object({
      service: serviceRowSchema,
      offices: z.array(officeSchema),
      role: z.enum(["main", "next"]),
    }),
  ),
  hotlines: z.array(hotlineSchema),
  conditions: z.array(conditionSchema),
});
export type Retrieved = z.infer<typeof retrievedSchema>;

export const planModelSchema = z.object({
  cards: z.array(
    z.object({
      service_id: serviceIdSchema,
      summary: z.string().max(200),
      steps: z.array(z.object({ item_id: z.string() })).max(12), // ordering only; post-process looks the text up by id
    }),
  ),
});
export type PlanModelOutput = z.infer<typeof planModelSchema>;

// ---------- What the browser receives ----------
export const planCardSchema = z.object({
  serviceId: serviceIdSchema,
  role: z.enum(["main", "next"]),
  name: z.string(),
  summary: z.string(),
  urgent: z.boolean(),
  orderNote: z.string().nullable(), // set when the order is catalog order, not AI order
  steps: z.array(z.object({ itemId: z.string(), text: z.string() })),
  documents: z.array(z.object({ itemId: z.string(), text: z.string(), required: z.boolean() })),
  fee: z.string(),
  feeNote: z.string().nullable(),
  deadline: z.string().nullable(),
  openHours: z.string().nullable(),
  online: z.object({ available: z.string(), note: z.string().nullable(), url: z.string().nullable() }),
  officeRule: serviceRowSchema.shape.office_rule,
  offices: z.array(officeSchema),
  hotlines: z.array(z.object({ number: z.string(), name: z.string(), source: z.string().nullable() })),
  source: z.object({ urls: z.array(z.string()), lastVerified: z.string(), verifiedLevel: z.string() }),
  reviewLabels: z.array(z.string()),
  speechText: z.string(),
  lineLines: z.array(z.string()), // the browser adds the navigate link (it knows the nearest office)
});
export type PlanCard = z.infer<typeof planCardSchema>;

export const responseSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("question"), question: z.string(), options: z.array(z.string()) }),
  z.object({ kind: z.literal("plan"), cards: z.array(planCardSchema) }),
  z.object({ kind: z.literal("emergency"), numbers: z.array(z.object({ number: z.string(), label: z.string() })) }),
  z.object({ kind: z.literal("unsupported"), message: z.string(), hotlines: z.array(z.object({ number: z.string(), label: z.string() })) }),
]);
export type PipelineResponse = z.infer<typeof responseSchema>;

export const stepNameSchema = z.enum(["pre_process", "understand", "retrieve", "plan", "post_process"]);
export type StepName = z.infer<typeof stepNameSchema>;

export const stepRecordSchema = z.object({
  name: stepNameSchema,
  startedAt: z.number(),
  ms: z.number(),
  ok: z.boolean(),
  details: z.array(z.object({ label: z.string(), value: z.string() })),
  error: z.string().optional(),
});
export type StepRecord = z.infer<typeof stepRecordSchema>;

// POST /api/transcribe success body.
export const transcribeResultSchema = z.object({ text: z.string(), ms: z.number() });
export type TranscribeResult = z.infer<typeof transcribeResultSchema>;
// One NDJSON line.
export type StreamLine =
  | { type: "step"; record: StepRecord }
  | { type: "final"; response: PipelineResponse };
