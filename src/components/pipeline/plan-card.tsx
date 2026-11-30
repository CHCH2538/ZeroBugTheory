"use client";

import { useState } from "react";
import type { PlanCard as PlanCardData } from "@/lib/pipeline/schema";
import { cutToFit } from "@/lib/shared/line-text";
import { distanceKm } from "@/lib/shared/haversine";
import { buildCalendarUrl, buildLineShareUrl, buildMapsUrl } from "@/lib/shared/links";
import { safeHttpUrl, telHref } from "@/lib/shared/safe-url";
import { Checklist } from "@/components/pipeline/checklist";
import { OfficeList, type Origin } from "@/components/pipeline/office-list";
import { ReadAloud } from "@/components/pipeline/read-aloud";

export function formatThaiDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("th-TH", { dateStyle: "long" });
}

export function PlanCard({ card }: { card: PlanCardData }) {
  const [origin, setOrigin] = useState<Origin | null>(null);
  const title = card.role === "next" ? `ขั้นต่อไป: ${card.name}` : card.name;
  const checklistText = [
    ...card.steps.map((s, i) => `${i + 1}. ${s.text}`),
    ...card.documents.map((d) => `- ${d.text}`),
  ].join("\n");
  const calendarUrl = buildCalendarUrl({ title: card.name, location: card.offices[0]?.name ?? "", details: checklistText });
  // Nearest office to the user's chosen location; no location means no navigate link in the LINE text.
  const nearest = origin
    ? card.offices
        .flatMap((o) => (o.lat !== null && o.lng !== null ? [{ o, km: distanceKm(origin, { lat: o.lat, lng: o.lng }) }] : []))
        .sort((x, y) => x.km - y.km)[0]?.o
    : undefined;
  const navUrl = nearest && nearest.lat !== null && nearest.lng !== null ? buildMapsUrl(nearest.lat, nearest.lng) : "";
  const lineUrl = buildLineShareUrl(cutToFit(card.lineLines, navUrl));
  const sources = card.source.urls.flatMap((u) => {
    const href = safeHttpUrl(u);
    return href ? [href] : [];
  });
  const onlineHref = safeHttpUrl(card.online.url);
  const isFraud = card.serviceId === "online_fraud";

  return (
    <article
      className="surface m-reveal grid gap-4"
      style={card.urgent ? { border: "4px solid var(--accent)" } : undefined}
      aria-labelledby={`card-${card.serviceId}-h`}
    >
      <div>
        <h3 id={`card-${card.serviceId}-h`} className="t-h2 break-words">
          {card.urgent ? (
            <span className="mr-2 inline-block rounded-full border-2 border-accent px-3 py-0.5 align-middle text-accent t-small">
              <span aria-hidden="true">⚠ </span>ด่วน
            </span>
          ) : null}
          {title}
        </h3>
        {card.orderNote ? <p className="t-small text-on-surface-muted">{card.orderNote}</p> : null}
      </div>
      <p className="t-body-lg">{card.summary}</p>

      <Checklist title="ขั้นตอน" ordered items={card.steps.map((s) => ({ id: s.itemId, text: s.text }))} />
      <Checklist
        title="เอกสารที่ต้องเตรียม"
        items={card.documents.map((d) => ({ id: d.itemId, text: d.text, note: d.required ? "ต้องมี" : "ถ้ามี" }))}
      />

      <dl className="grid gap-2">
        <div>
          <dt className="t-small text-on-surface-muted">ค่าธรรมเนียม</dt>
          <dd>
            {card.fee}
            {card.feeNote ? <span className="t-small text-on-surface-muted"> ({card.feeNote})</span> : null}
          </dd>
        </div>
        {card.deadline ? (
          <div>
            <dt className="t-small text-on-surface-muted">กำหนดเวลา</dt>
            <dd>{card.deadline}</dd>
          </div>
        ) : null}
        {card.openHours ? (
          <div>
            <dt className="t-small text-on-surface-muted">เวลาให้บริการ</dt>
            <dd>{card.openHours}</dd>
          </div>
        ) : null}
        <div>
          <dt className="t-small text-on-surface-muted">ทำออนไลน์ได้ไหม</dt>
          <dd>
            {card.online.available}
            {card.online.note ? <span className="t-small text-on-surface-muted"> ({card.online.note})</span> : null}
          </dd>
        </div>
      </dl>
      {onlineHref ? (
        <a className="btn m-press m-hover justify-self-start" href={onlineHref} target="_blank" rel="noopener noreferrer">
          ทำทางออนไลน์
        </a>
      ) : null}
      {isFraud ? <p className="t-h3">ไม่ต้องเดินทาง</p> : null}

      {card.reviewLabels.length > 0 ? (
        <ul className="grid gap-1">
          {card.reviewLabels.map((l) => (
            <li key={l} className="font-semibold text-warn">
              <span aria-hidden="true">! </span>
              {l}
            </li>
          ))}
        </ul>
      ) : null}

      {card.offices.length > 0 ? (
        <div>
          <h4 className="t-body-lg font-semibold">สถานที่ใกล้คุณ</h4>
          <OfficeList offices={card.offices} onlineUrl={card.online.url} online={isFraud} origin={origin} onOrigin={setOrigin} />
        </div>
      ) : null}

      {card.hotlines.length > 0 ? (
        <div>
          <h4 className="t-body-lg font-semibold">โทรถามได้ที่</h4>
          <ul className="stack mt-1">
            {card.hotlines.map((h) => {
              const href = telHref(h.number);
              return href ? (
                <li key={h.number}>
                  <a className="btn m-press m-hover" href={href}>
                    โทร {h.number} {h.name}
                  </a>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      ) : null}

      <div className="stack">
        <a className="btn btn-primary m-press" href={lineUrl} target="_blank" rel="noopener noreferrer">
          ส่งให้ลูกหลาน
        </a>
        <a className="btn m-press m-hover" href={calendarUrl} target="_blank" rel="noopener noreferrer">
          เพิ่มลงปฏิทิน
        </a>
        <ReadAloud text={card.speechText} />
      </div>

      <div className="t-small text-on-surface-muted border-t border-line-on-surface pt-3">
        <p>ระดับการตรวจสอบ: {card.source.verifiedLevel}</p>
        <p>ตรวจข้อมูลล่าสุด: {formatThaiDate(card.source.lastVerified)}</p>
        {sources.length > 0 ? (
          <ul>
            {sources.map((u) => (
              <li key={u}>
                <a className="link break-all" href={u} target="_blank" rel="noopener noreferrer">
                  แหล่งข้อมูล: {u}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
