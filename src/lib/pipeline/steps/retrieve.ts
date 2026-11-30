import "server-only";
import { getHotlinesByNumbers, getNextServices, getOfficesForAgencies, getServicesByIds } from "@/lib/db/catalog";
import { conditionSchema, type Retrieved, type ServiceId, type ServiceRow, type StepRecord } from "@/lib/pipeline/schema";

// shortcut: services in the catalog list no hotlines, so this maps agency to the hotline whose
// `use_when` in data/hotlines.json fits it. Move it into the catalog when the data gets a field.
const HOTLINE_BY_AGENCY: Record<string, string> = {
  police_metro: "1555", // phone-less police stations point to 1555 (Requirement 10.16)
  police_online: "1441",
  bma_district: "1555",
  bma_express: "1555",
  dlt: "1584",
};

export type RetrieveInput = { serviceIds: ServiceId[]; conditions: string[] };
export type RetrieveResult = Retrieved & { details: StepRecord["details"] };

// Rows come back already parsed by catalog.ts (Item_Ids included), so they are not parsed again here.
export async function retrieve(input: RetrieveInput): Promise<RetrieveResult> {
  const conditions = input.conditions.map((c) => {
    const parsed = conditionSchema.safeParse(c);
    if (!parsed.success) {
      console.error("retrieve: unknown condition rejected", c);
      throw new Error("ระบบไม่รู้จักเงื่อนไขที่ได้รับ ลองเลือกบริการจากเมนูแทน");
    }
    return parsed.data;
  });

  const mainIds = [...new Set(input.serviceIds)];
  const links = await getNextServices(mainIds, conditions);
  const nextIds = [...new Set(links.map((l) => l.to_service_id))].filter((id) => !mainIds.includes(id));

  const rows = await getServicesByIds([...mainIds, ...nextIds]);
  const byId = new Map<string, ServiceRow>(rows.map((r) => [r.id, r]));
  for (const id of [...mainIds, ...nextIds]) {
    if (!byId.has(id)) {
      console.error("retrieve: service row missing", id);
      throw new Error("ไม่พบข้อมูลบริการนี้ในระบบ ลองใหม่อีกครั้งหรือเลือกบริการจากเมนู");
    }
  }

  const agencyIds = (s: ServiceRow) => [s.agency_id, ...s.alt_agency_ids];
  const officeAgencies = [
    ...new Set(rows.filter((s) => s.office_rule !== "online_first").flatMap(agencyIds)),
  ];
  const hotlineNumbers = [
    ...new Set(rows.flatMap((s) => agencyIds(s).flatMap((a) => HOTLINE_BY_AGENCY[a] ?? []))),
  ];
  const [offices, hotlines] = await Promise.all([
    officeAgencies.length ? getOfficesForAgencies(officeAgencies) : Promise.resolve([]),
    hotlineNumbers.length ? getHotlinesByNumbers(hotlineNumbers) : Promise.resolve([]),
  ]);

  const services = [
    ...mainIds.map((id) => ({ id, role: "main" as const })),
    ...nextIds.map((id) => ({ id, role: "next" as const })),
  ].map(({ id, role }) => {
    const service = byId.get(id)!;
    const agencies = agencyIds(service);
    return {
      service,
      role,
      // online_first returns the online channel only (Requirement 5.9)
      offices: service.office_rule === "online_first" ? [] : offices.filter((o) => agencies.includes(o.agency_id)),
    };
  });

  const itemCount = services.reduce(
    (n, s) => n + s.service.pre_steps.length + s.service.documents.length + s.service.steps.length,
    0,
  );
  return {
    services,
    hotlines,
    conditions,
    details: [
      { label: "บริการที่ดึงข้อมูล", value: services.map((s) => s.service.name).join(", ") },
      { label: "รายการที่อ้างอิงได้", value: `${itemCount} รายการ` },
      { label: "สถานที่ที่เป็นตัวเลือก", value: `${services.reduce((n, s) => n + s.offices.length, 0)} แห่ง` },
    ],
  };
}
