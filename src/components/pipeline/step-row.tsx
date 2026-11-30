"use client";

import { useId, useState } from "react";
import type { StepName, StepRecord } from "@/lib/pipeline/schema";

export type RowState = "waiting" | "running" | "done" | "failed" | "skipped";

export const STEP_TITLES: Record<StepName, string> = {
  pre_process: "ตรวจข้อความและปกปิดข้อมูลส่วนตัว",
  understand: "เข้าใจเรื่องที่เล่า",
  retrieve: "ค้นข้อมูลหน่วยงาน",
  plan: "เรียบเรียงแผน",
  post_process: "ตรวจแผนและเตรียมข้อความส่งต่อ",
};

const STATE_WORD: Record<RowState, string> = {
  waiting: "รอคิว",
  running: "กำลังทำ",
  done: "เสร็จแล้ว",
  failed: "ไม่สำเร็จ",
  skipped: "ไม่ได้ใช้ขั้นนี้",
};

const STATE_COLOR: Record<RowState, string> = {
  waiting: "text-on-surface-muted",
  running: "text-warn",
  done: "text-ok",
  failed: "text-danger",
  skipped: "text-on-surface-muted",
};

function StateIcon({ state }: { state: RowState }) {
  const common = { width: 24, height: 24, viewBox: "0 0 24 24", "aria-hidden": true, focusable: false } as const;
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (state === "done")
    return (
      <svg {...common} className="m-check">
        <path pathLength={1} d="M5 13l4 4L19 7" />
      </svg>
    );
  if (state === "failed")
    return (
      <svg {...common}>
        <path {...stroke} d="M6 6l12 12M18 6L6 18" />
      </svg>
    );
  if (state === "running")
    return (
      <svg {...common} className="m-spin">
        <path {...stroke} d="M12 3a9 9 0 1 0 9 9" />
      </svg>
    );
  if (state === "skipped")
    return (
      <svg {...common}>
        <path {...stroke} d="M5 12h14" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle {...stroke} cx="12" cy="12" r="8" />
    </svg>
  );
}

export function StepRow({ name, state, record }: { name: StepName; state: RowState; record: StepRecord | undefined }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const details = record?.details ?? [];
  return (
    <li className={`surface m-enter m-status ${state === "failed" ? "m-shake" : ""}`}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="t-h3 min-w-0 flex-1 basis-56">{STEP_TITLES[name]}</h3>
        <p className={`m-status flex items-center gap-2 font-semibold ${STATE_COLOR[state]}`}>
          <StateIcon state={state} />
          <span className={state === "running" ? "m-pulse" : ""}>{STATE_WORD[state]}</span>
        </p>
        {record ? (
          <p className="t-label text-on-surface-muted">
            <span className="sr-only">ใช้เวลา </span>
            {Math.round(record.ms)} ms
          </p>
        ) : null}
      </div>
      {record?.error ? <p className="mt-2 text-danger">{record.error}</p> : null}
      {details.length > 0 ? (
        <>
          <button
            type="button"
            className="btn m-press m-hover mt-3"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "ซ่อนผลของขั้นนี้" : "ดูผลของขั้นนี้"}
          </button>
          <div id={bodyId} className="m-expand" data-open={open} inert={!open}>
            <dl className="grid gap-3 p-1 pt-3">
              {details.map((d, i) => (
                <div key={`${d.label}-${i}`}>
                  <dt className="t-small text-on-surface-muted">{d.label}</dt>
                  <dd className="whitespace-pre-wrap break-words">{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </>
      ) : null}
    </li>
  );
}
