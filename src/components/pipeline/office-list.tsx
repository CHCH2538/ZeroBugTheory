"use client";

import { useId, useState } from "react";
import type { Office } from "@/lib/pipeline/schema";
import { distanceKm } from "@/lib/shared/haversine";
import { buildMapsUrl } from "@/lib/shared/links";
import { safeHttpUrl, telHref } from "@/lib/shared/safe-url";
import { formatFormula, minutesFor } from "@/lib/shared/travel";
import demoLocations from "../../../data/demo-locations.json";

type Place = { id: string; name: string; lat: number; lng: number };
export type Origin = { label: string; lat: number; lng: number };

// Fallback only; real GPS is the primary path. Names already start with "ตำแหน่งจำลอง". Source: README "Data sources".
const DEMO_LOCATIONS: Place[] = demoLocations;

const POLICE_AGENCY = "police_metro";
const GOVERNMENT_HOTLINE = "1555";
const simLabel = (p: Place) => p.name;

type Row = { office: Office; km: number | null };

function nearestTwoPerAgency(offices: Office[], origin: Origin): Row[] {
  const byAgency = new Map<string, Office[]>();
  for (const o of offices) byAgency.set(o.agency_id, [...(byAgency.get(o.agency_id) ?? []), o]);
  const rows: Row[] = [];
  for (const list of byAgency.values()) {
    const ranked: Row[] = [];
    const unranked: Row[] = [];
    for (const office of list) {
      if (office.lat === null || office.lng === null) unranked.push({ office, km: null });
      else ranked.push({ office, km: distanceKm(origin, { lat: office.lat, lng: office.lng }) });
    }
    ranked.sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
    rows.push(...[...ranked, ...unranked].slice(0, 2));
  }
  return rows;
}

export function OfficeList({
  offices,
  onlineUrl,
  online,
  origin,
  onOrigin,
}: {
  origin: Origin | null;
  onOrigin: (o: Origin | null) => void;
  offices: Office[];
  onlineUrl: string | null;
  /** True for services that can be done without travelling. */
  online: boolean;
}) {
  const id = useId();
  const [district, setDistrict] = useState("");
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsMsg, setGpsMsg] = useState<string | null>(null);

  const districts = [...new Set(offices.flatMap((o) => (o.district ? [o.district] : [])))].sort((a, b) =>
    a.localeCompare(b, "th"),
  );
  const pool = district ? offices.filter((o) => o.district === district) : offices;
  const rows: Row[] | null = origin
    ? nearestTwoPerAgency(pool, origin)
    : district
      ? pool.map((office) => ({ office, km: null }))
      : null;
  const nearestKm = rows?.flatMap((r) => (r.km === null ? [] : [r.km])).sort((a, b) => a - b)[0];
  const onlineHref = safeHttpUrl(onlineUrl);

  function useGps() {
    if (gpsBusy) return;
    if (!("geolocation" in navigator)) {
      setGpsMsg("เครื่องนี้ไม่รองรับการหาตำแหน่ง เลือกเขตหรือตำแหน่งจำลองแทนได้");
      return;
    }
    setGpsBusy(true);
    setGpsMsg(null);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        onOrigin({ label: "ตำแหน่งปัจจุบันของคุณ", lat: p.coords.latitude, lng: p.coords.longitude });
        setGpsBusy(false);
      },
      () => {
        setGpsMsg("ขอตำแหน่งไม่ได้ เลือกเขตหรือตำแหน่งจำลองแทนได้");
        setGpsBusy(false);
      },
      { timeout: 10000 },
    );
  }

  return (
    <div className="grid gap-3">
      <div className="stack items-end">
        <button type="button" className="btn m-press m-hover" onClick={useGps} aria-disabled={gpsBusy}>
          {gpsBusy ? "กำลังหาตำแหน่ง…" : "ใช้ตำแหน่งปัจจุบัน"}
        </button>
        {DEMO_LOCATIONS.length > 0 ? (
          <div>
            <label htmlFor={`${id}-sim`} className="t-small block">
              จำลองตำแหน่ง
            </label>
            <select
              id={`${id}-sim`}
              className="field"
              value={DEMO_LOCATIONS.find((d) => simLabel(d) === origin?.label)?.id ?? ""}
              onChange={(e) => {
                const p = DEMO_LOCATIONS.find((d) => d.id === e.target.value);
                onOrigin(p ? { label: simLabel(p), lat: p.lat, lng: p.lng } : null);
              }}
            >
              <option value="">ไม่จำลอง</option>
              {DEMO_LOCATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <button type="button" className="btn" aria-disabled="true" aria-describedby={`${id}-simwhy`}>
              จำลองตำแหน่ง
            </button>
            <p id={`${id}-simwhy`} className="t-small text-on-surface-muted">
              ใช้ไม่ได้ตอนนี้ เพราะยังไม่มีพิกัดตัวอย่าง
            </p>
          </div>
        )}
      </div>
      <p className="t-small text-on-surface-muted">ตำแหน่งของคุณอยู่ในเครื่องนี้เท่านั้น ไม่ถูกส่งไปที่เซิร์ฟเวอร์</p>
      {gpsMsg ? <p className="t-small">{gpsMsg}</p> : null}
      {origin ? <p className="font-semibold">ตำแหน่งที่ใช้: {origin.label}</p> : null}

      {districts.length > 0 ? (
        <div>
          <label htmlFor={`${id}-district`} className="t-small block">
            เลือกเขต
          </label>
          <select id={`${id}-district`} className="field" value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">ทุกเขต</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {online && origin && nearestKm !== undefined ? (
        <p className="font-semibold">
          ไม่ต้องเดินทาง ถ้าไปที่ใกล้สุดต้องใช้เวลาประมาณ {minutesFor(nearestKm)} นาทีต่อเที่ยว ทำออนไลน์ประหยัดเวลานี้ได้
        </p>
      ) : null}

      {rows === null ? (
        <p>เลือกเขตหรือกด “ใช้ตำแหน่งปัจจุบัน” เพื่อดูสถานที่ที่ใกล้ที่สุด</p>
      ) : rows.length === 0 ? (
        <p>ไม่พบสถานที่ในเขตนี้ ลองเลือกเขตอื่น</p>
      ) : (
        <ul className="grid gap-4">
          {rows.map(({ office, km }) => {
            const tel = telHref(office.phone);
            return (
              <li key={office.id} className="grid gap-2 border-t border-line-on-surface pt-3">
                <p className="t-body-lg font-semibold">{office.name}</p>
                {office.district ? <p className="t-small text-on-surface-muted">เขต {office.district}</p> : null}
                {km !== null ? (
                  <p>
                    {formatFormula(km)}
                    <span className="t-small text-on-surface-muted"> (วัดเป็นเส้นตรง เวลาจริงอาจต่างไป)</span>
                  </p>
                ) : office.lat === null || office.lng === null ? (
                  <p>ยังไม่มีพิกัดของสถานที่นี้</p>
                ) : null}
                <p>เวลาทำการ: {office.hours_text ?? "ยังไม่มีข้อมูลเวลาทำการ"}</p>
                {office.agency_id === POLICE_AGENCY ? <p className="font-semibold">โทรยืนยันว่ารับผิดชอบพื้นที่นี้</p> : null}
                {!office.list_verified || !office.contact_verified ? (
                  <p className="font-semibold text-warn">
                    <span aria-hidden="true">! </span>ควรโทรยืนยัน ข้อมูลของที่นี่ยังไม่ได้ตรวจครบ
                  </p>
                ) : null}
                <div className="stack">
                  {tel && office.phone ? (
                    <a className="btn m-press m-hover" href={tel}>
                      โทร {office.phone}
                    </a>
                  ) : (
                    <a className="btn m-press m-hover" href={`tel:${GOVERNMENT_HOTLINE}`}>
                      ไม่มีเบอร์ของที่นี่ โทร {GOVERNMENT_HOTLINE} (สายด่วนรัฐบาล)
                    </a>
                  )}
                  {onlineHref ? (
                    <a className="btn m-press m-hover" href={onlineHref} target="_blank" rel="noopener noreferrer">
                      ติดต่อทางออนไลน์ (ไม่ต้องโทร)
                    </a>
                  ) : null}
                  {office.lat !== null && office.lng !== null ? (
                    <a
                      className="btn m-press m-hover"
                      href={buildMapsUrl(office.lat, office.lng)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      นำทาง
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
