import "server-only";
import { maskSensitive } from "@/lib/shared/mask";
import type { PipelineInput, PreProcessOutput, StepRecord } from "@/lib/pipeline/schema";

// Zero-width space/non-joiner/joiner, word joiner, BOM.
const ZERO_WIDTH = /[\u200B-\u200D\u2060\uFEFF]/g;
// A user must not close our tag early and write outside it.
const TAG = /<\/?\s*user_message\s*>/gi;

// C15. Always an emergency on their own.
const EMERGENCY_WORDS = ["ช่วยด้วย", "ตามมา", "ทำร้าย", "ข่มขู่", "จะฆ่า", "ถูกขู่", "ถูกทำร้าย", "หัวใจหยุด", "หมดสติ", "หยุดหายใจ", "จี้", "ปล้น", "ฆ่า"];
// "กำลัง" ("in the middle of") only counts with one of these. Alone it matches "กำลังจะทำบัตร".
const HARM_WORDS = ["ทำร้าย", "ตามมา", "ฆ่า", "ข่มขู่", "ขู่", "ปล้น", "จี้", "บุกเข้า", "ลวนลาม", "ข่มขืน"];

function isEmergency(text: string): boolean {
  if (EMERGENCY_WORDS.some((w) => text.includes(w))) return true;
  return text.includes("กำลัง") && HARM_WORDS.some((w) => text.includes(w));
}

export type PreProcessResult = PreProcessOutput & { details: StepRecord["details"] };

export async function preProcess(messages: PipelineInput["messages"]): Promise<PreProcessResult> {
  let maskedCount = 0;
  const cleaned = messages.map((m) => {
    const trimmed = m.content.replace(ZERO_WIDTH, "").trim();
    const masked = maskSensitive(trimmed);
    maskedCount += masked.count;
    return { role: m.role, text: masked.text.replace(TAG, "") };
  });

  // Latest user message, after cleaning (Requirement 3.3).
  const latestUser = [...cleaned].reverse().find((m) => m.role === "user");
  const emergency = latestUser ? isEmergency(latestUser.text) : false;

  const out = cleaned.map((m) => ({
    role: m.role,
    content: m.role === "user" ? `<user_message>${m.text}</user_message>` : m.text,
  }));

  return {
    messages: out,
    maskedCount,
    emergency,
    details: [
      { label: "ปิดบังเลขส่วนตัว", value: maskedCount > 0 ? `ปิดบังเลข ${maskedCount} ชุด` : "ไม่พบเลขส่วนตัว" },
      { label: "คำฉุกเฉิน", value: emergency ? "พบคำฉุกเฉิน" : "ไม่พบคำฉุกเฉิน" },
    ],
  };
}
