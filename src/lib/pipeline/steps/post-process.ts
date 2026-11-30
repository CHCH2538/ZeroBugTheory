import "server-only";
import type {
  Condition,
  Hotline,
  Office,
  PlanCard,
  PlanModelOutput,
  Retrieved,
  ServiceRow,
  StepRecord,
} from "@/lib/pipeline/schema";
import { needsReview } from "@/lib/shared/staleness";

export type PostProcessResult = { cards: PlanCard[]; details: StepRecord["details"] };

const CATALOG_ORDER_NOTE = "ลำดับตามข้อมูลต้นทาง ไม่ได้เรียงโดย AI";
const VERIFIED_TEXT: Record<string, string> = {
  secondary_sources: "รวบรวมจากแหล่งข่าวและบทความที่อ้างอิงหน่วยงาน ยังไม่ได้ยืนยันกับหน่วยงานโดยตรง",
};
const ONLINE_TEXT = { true: "ทำออนไลน์ได้", false: "ต้องไปที่สำนักงาน", partial: "ทำออนไลน์ได้บางส่วน" } as const;

// shortcut: same agency-to-hotline map as retrieve.ts (a step may not import a step); move into the catalog when it gets a field.
const HOTLINE_BY_AGENCY: Record<string, string> = {
  police_online: "1441",
  bma_district: "1555",
  bma_express: "1555",
  dlt: "1584",
};
// Requirement 10.16 / 10.18: stations and express points with no catalog phone point to 1555.
const NEEDS_1555_WITHOUT_PHONE = new Set(["police_metro", "bma_express"]);

const active = (condition: Condition | null, conditions: Condition[]) => condition === null || conditions.includes(condition);

// Property 8: only steps whose cited id is in `allowed` survive.
export function dropUncited<T extends { itemId: string }>(steps: T[], allowed: Set<string>): { kept: T[]; dropped: number } {
  const kept = steps.filter((s) => allowed.has(s.itemId));
  return { kept, dropped: steps.length - kept.length };
}

function formatFee(fee: ServiceRow["fee_thb"]): string {
  if (fee === null || fee === 0) return "ไม่มีค่าธรรมเนียม";
  if (typeof fee === "number") return `${fee} บาท`;
  return `รถยนต์ ${fee.car} บาท, รถจักรยานยนต์ ${fee.motorcycle} บาท`;
}

const digits = (n: string) => n.split("").join(" ");

function cardHotlines(s: ServiceRow, offices: Office[], all: Hotline[]): Hotline[] {
  const agencies = [s.agency_id, ...s.alt_agency_ids];
  const numbers = new Set(agencies.flatMap((a) => HOTLINE_BY_AGENCY[a] ?? []));
  if (offices.some((o) => !o.phone && NEEDS_1555_WITHOUT_PHONE.has(o.agency_id))) numbers.add("1555");
  return all.filter((h) => numbers.has(h.number));
}

export function postProcess(plan: PlanModelOutput | null, retrieved: Retrieved, now: Date = new Date()): PostProcessResult {
  const { conditions } = retrieved;
  const byService = new Map(retrieved.services.map((s) => [s.service.id, s]));
  const usable = (s: ServiceRow) => {
    const pre = s.pre_steps.filter((i) => active(i.condition, conditions));
    return { pre, steps: s.steps };
  };

  // Validate the plan: every cited id must belong to that service and its condition must apply.
  let dropped = 0;
  const planned = new Map<string, { itemId: string; text: string }[]>();
  if (plan) {
    for (const c of plan.cards) {
      const hit = byService.get(c.service_id);
      if (!hit || planned.has(c.service_id)) {
        dropped += c.steps.length || 1;
        continue;
      }
      const u = usable(hit.service);
      const textById = new Map([...u.pre, ...u.steps].map((i) => [i.itemId, i.text]));
      const { kept, dropped: n } = dropUncited(
        c.steps.map((s) => ({ itemId: s.item_id })),
        new Set(textById.keys()),
      );
      dropped += n;
      planned.set(c.service_id, kept.map((k) => ({ itemId: k.itemId, text: textById.get(k.itemId) ?? "" })));
    }
  }
  const useCatalogOrder = !plan || dropped > 0; // Requirements 6.6, 7.5

  const cards = retrieved.services.map(({ service: s, role, offices }): PlanCard => {
    const u = usable(s);
    const fromPlan = !useCatalogOrder ? planned.get(s.id) : undefined;
    const steps = fromPlan?.length ? fromPlan : [...u.pre, ...u.steps].map((i) => ({ itemId: i.itemId, text: i.text }));
    const documents = s.documents
      .filter((d) => active(d.condition, conditions))
      .map((d) => ({ itemId: d.itemId, text: d.text, required: d.required }));
    const hotlines = cardHotlines(s, offices, retrieved.hotlines).map((h) => ({ number: h.number, name: h.name, source: h.source }));
    const fee = formatFee(s.fee_thb);
    const online = {
      available: ONLINE_TEXT[String(s.online.available) as keyof typeof ONLINE_TEXT],
      note: s.online.note,
      url: s.online.url,
    };

    const reviewLabels: string[] = [];
    if (needsReview(s.last_verified, now)) reviewLabels.push("ข้อมูลนี้ตรวจล่าสุดเกิน 90 วันแล้ว ควรตรวจกับหน่วยงานอีกครั้ง");
    if (s.id === "dl_renew_5y" || s.eligibility_rules?.some((r) => r.verify)) {
      reviewLabels.push("กฎข้อนี้ยังต้องตรวจกับกรมการขนส่งทางบกก่อนไป");
    }
    if (offices.some((o) => !o.list_verified)) reviewLabels.push("รายชื่อสถานที่บางแห่งยังไม่ได้ตรวจสอบ");
    if (hotlines.some((h) => !h.source)) reviewLabels.push("เบอร์โทรบางเบอร์ยังไม่มีแหล่งอ้างอิง");

    const hotlineText = hotlines.map((h) => `${h.name} ${h.number}`);
    const lineLines = [
      s.name,
      ...steps.map((x, i) => `${i + 1}. ${x.text}`),
      ...(documents.length ? ["เอกสาร:", ...documents.map((d) => `- ${d.text}`)] : []),
      `ค่าธรรมเนียม: ${fee}${s.fee_note ? ` (${s.fee_note})` : ""}`,
      ...(s.deadline ? [`กำหนดเวลา: ${s.deadline}`] : []),
      ...(s.online.url ? [`ออนไลน์: ${s.online.url}`] : []),
      ...hotlineText.map((t) => `โทร ${t}`),
    ];

    const speechText = [
      s.name,
      ...steps.map((x, i) => `ขั้นที่ ${i + 1} ${x.text}`),
      documents.length ? `เอกสารที่ต้องเตรียม ${documents.map((d) => d.text).join(" ")}` : "",
      `ค่าธรรมเนียม ${fee}`,
      s.deadline ? `กำหนดเวลา ${s.deadline}` : "",
      ...hotlines.map((h) => `โทร ${h.name} หมายเลข ${digits(h.number)}`),
    ]
      .filter(Boolean)
      .join(" ");

    return {
      serviceId: s.id,
      role,
      name: s.name,
      summary: (!useCatalogOrder && plan?.cards.find((c) => c.service_id === s.id)?.summary) || `ขั้นตอนของ${s.name}ตามข้อมูลหน่วยงาน`,
      urgent: s.id === "online_fraud" || (conditions.includes("lost_bank_card") && s.pre_steps.some((i) => i.condition === "lost_bank_card")),
      orderNote: fromPlan?.length ? null : CATALOG_ORDER_NOTE,
      steps,
      documents,
      fee,
      feeNote: s.fee_note,
      deadline: s.deadline,
      openHours: s.open_hours,
      online,
      officeRule: s.office_rule,
      offices,
      hotlines,
      source: {
        urls: s.sources,
        lastVerified: s.last_verified,
        verifiedLevel: VERIFIED_TEXT[s.verified_level] ?? s.verified_level,
      },
      reviewLabels,
      speechText,
      lineLines,
    };
  });

  return {
    cards,
    details: [
      { label: "ลำดับขั้นตอน", value: useCatalogOrder ? CATALOG_ORDER_NOTE : "เรียงโดย AI และตรวจกับข้อมูลต้นทางแล้ว" },
      { label: "ขั้นตอนที่ถูกตัดออก (อ้างอิงไม่ถูกต้อง)", value: `${dropped} ขั้นตอน` },
      { label: "การ์ดที่สร้าง", value: `${cards.length} ใบ` },
    ],
  };
}
