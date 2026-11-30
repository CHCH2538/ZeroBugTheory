"use client";

import { useEffect, useRef } from "react";
import type { PipelineResponse } from "@/lib/pipeline/schema";
import { telHref } from "@/lib/shared/safe-url";
import { EmergencyPanel } from "@/components/pipeline/emergency-panel";
import { PlanCard } from "@/components/pipeline/plan-card";

const HEADING: Record<PipelineResponse["kind"], string> = {
  question: "ขอถามเพิ่มนิดเดียว",
  plan: "แผนของคุณ",
  emergency: "เบอร์ฉุกเฉิน",
  unsupported: "ยังไม่รองรับเรื่องนี้",
};

export function ResultPanel({
  response,
  busy,
  onChoose,
}: {
  response: PipelineResponse | null;
  busy: boolean;
  onChoose: (option: string) => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const optionRef = useRef<HTMLButtonElement>(null);
  const callRef = useRef<HTMLAnchorElement>(null);

  // Focus moves once per reply, to the thing the user needs next.
  useEffect(() => {
    if (!response) return;
    if (response.kind === "plan") headingRef.current?.focus();
    else if (response.kind === "question") optionRef.current?.focus();
    else if (response.kind === "emergency") callRef.current?.focus();
  }, [response]);

  const cards =
    response?.kind === "plan"
      ? [...response.cards.filter((c) => c.role === "main"), ...response.cards.filter((c) => c.role === "next")]
      : [];

  return (
    <section aria-labelledby="result-h" className="grid gap-4">
      <h2 id="result-h" ref={headingRef} tabIndex={-1} className="t-h2">
        {response ? HEADING[response.kind] : "ผลลัพธ์"}
      </h2>
      {!response ? (
        <p>{busy ? "กำลังเตรียมผลลัพธ์ ดูความคืบหน้าได้ที่ขั้นตอนด้านบน" : "ยังไม่มีผลลัพธ์ เล่าเรื่องหรือกดปุ่มเรื่องที่ต้องการด้านบน"}</p>
      ) : null}

      {response?.kind === "question" ? (
        <div className="surface m-reveal grid gap-4">
          <p className="t-body-lg">{response.question}</p>
          <ul className="grid gap-[var(--target-gap)]">
            {response.options.map((o, i) => (
              <li key={o}>
                <button
                  ref={i === 0 ? optionRef : undefined}
                  type="button"
                  className="btn m-press m-hover w-full"
                  aria-disabled={busy}
                  onClick={() => {
                    if (!busy) onChoose(o);
                  }}
                >
                  {o}
                </button>
              </li>
            ))}
          </ul>
          <p className="t-small text-on-surface-muted">หรือพิมพ์คำตอบในช่องด้านบนก็ได้</p>
        </div>
      ) : null}

      {response?.kind === "emergency" ? <EmergencyPanel numbers={response.numbers} firstLinkRef={callRef} /> : null}

      {response?.kind === "unsupported" ? (
        <div className="surface m-reveal grid gap-4">
          <p className="t-body-lg">{response.message}</p>
          <ul className="grid gap-[var(--target-gap)]">
            {response.hotlines.map((h) => {
              const href = telHref(h.number);
              return href ? (
                <li key={h.number}>
                  <a className="btn m-press m-hover w-full" href={href}>
                    โทร {h.number} <span className="t-small font-normal">{h.label}</span>
                  </a>
                </li>
              ) : null;
            })}
          </ul>
        </div>
      ) : null}

      {cards.length > 0 ? (
        <div className="grid gap-4">
          {cards.map((c) => (
            <PlanCard key={`${c.role}-${c.serviceId}`} card={c} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
