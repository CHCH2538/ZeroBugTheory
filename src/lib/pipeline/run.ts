import "server-only";
import { getHotlinesByNumbers } from "@/lib/db/catalog";
import type {
  PipelineInput,
  PipelineResponse,
  PlanModelOutput,
  ServiceId,
  StepName,
  StepRecord,
  StreamLine,
} from "@/lib/pipeline/schema";
import { planStep } from "@/lib/pipeline/steps/plan";
import { postProcess } from "@/lib/pipeline/steps/post-process";
import { preProcess } from "@/lib/pipeline/steps/pre-process";
import { retrieve } from "@/lib/pipeline/steps/retrieve";
import { understand } from "@/lib/pipeline/steps/understand";

const MAX_MODEL_CALLS = 2; // Requirement 23.14: understand + plan
const THAI = /[\u0E00-\u0E7F]/;
const GENERIC_ERROR: Record<StepName, string> = {
  pre_process: "เตรียมข้อความไม่สำเร็จ ลองอีกครั้ง",
  understand: "ระบบยังเข้าใจเรื่องนี้ไม่ได้ ลองเลือกบริการจากเมนูแทน",
  retrieve: "ดึงข้อมูลบริการไม่สำเร็จ ลองอีกครั้งหรือเลือกบริการจากเมนู",
  plan: "จัดลำดับไม่สำเร็จ แสดงตามลำดับของข้อมูลต้นทางแทน",
  post_process: "สรุปผลไม่สำเร็จ ลองอีกครั้ง",
};

type Timed<T> = { record: StepRecord; value: T | undefined };

// Runs one step, times it, and turns a throw into a failed record with a short Thai message.
// Logs the step name and error text only, never the user's message.
async function timed<T>(
  name: StepName,
  fn: () => Promise<T>,
  details: (value: T) => StepRecord["details"],
): Promise<Timed<T>> {
  const startedAt = Date.now();
  try {
    const value = await fn();
    return { record: { name, startedAt, ms: Date.now() - startedAt, ok: true, details: details(value) }, value };
  } catch (error) {
    const text = error instanceof Error ? error.message : "unknown";
    console.error(`pipeline step ${name} failed:`, error instanceof Error ? error.name : "Error", text.slice(0, 300));
    // Steps throw Thai messages meant for the user; anything else (SDK, database) gets the generic one.
    const message = THAI.test(text) ? text : GENERIC_ERROR[name];
    return { record: { name, startedAt, ms: Date.now() - startedAt, ok: false, details: [], error: message }, value: undefined };
  }
}

// Numbers come from the Catalog hotlines (Requirement 14.2); the label is its name.
async function hotlineList(numbers: string[]): Promise<{ number: string; label: string }[]> {
  try {
    const rows = await getHotlinesByNumbers(numbers);
    return numbers.flatMap((n) => rows.filter((r) => r.number === n).map((r) => ({ number: r.number, label: r.name })));
  } catch (error) {
    console.error("pipeline hotlines failed:", error instanceof Error ? error.message : "unknown");
    // shortcut: a life-safety panel must not depend on the database; unlabeled numbers, replace with a cached catalog read if needed
    return numbers.map((number) => ({ number, label: "โทร" }));
  }
}

export async function runPipeline(
  input: PipelineInput,
  onStep: (line: StreamLine) => void,
  signal: AbortSignal,
): Promise<void> {
  const step = (record: StepRecord) => onStep({ type: "step", record });
  const final = (response: PipelineResponse) => onStep({ type: "final", response });
  let modelCalls = 0;
  // A step that would need a third model call is blocked with a message, never dropped (23.14).
  const blocked = (name: StepName): Timed<never> => ({
    record: { name, startedAt: Date.now(), ms: 0, ok: false, details: [], error: "คำขอนี้ซับซ้อนเกินไปสำหรับตอนนี้ ลองเลือกบริการจากเมนูแทน" },
    value: undefined,
  });

  const pre = await timed("pre_process", () => preProcess(input.messages), (v) => v.details);
  step(pre.record);
  if (!pre.value) return;
  if (pre.value.emergency) {
    final({ kind: "emergency", numbers: await hotlineList(["191", "1669"]) });
    return;
  }
  if (signal.aborted) return;

  let serviceIds: ServiceId[];
  let conditions: string[] = [];
  if (input.serviceId) {
    // Fallback menu (F10): no model call, the resident picked the service.
    step({ name: "understand", startedAt: Date.now(), ms: 0, ok: true, details: [{ label: "ผล", value: "ผู้ใช้เลือกบริการจากเมนู" }] });
    serviceIds = [input.serviceId];
  } else {
    const preValue = pre.value;
    const und = modelCalls < MAX_MODEL_CALLS
      ? (modelCalls++, await timed("understand", () => understand(preValue, signal), (v) => v.details))
      : blocked("understand");
    if (signal.aborted) return;
    step(und.record);
    if (!und.value) return;
    const out = und.value.output;
    if (out.kind === "emergency") {
      final({ kind: "emergency", numbers: await hotlineList(["191", "1669"]) });
      return;
    }
    if (out.kind === "question") {
      final({ kind: "question", question: out.question, options: out.options });
      return;
    }
    if (out.kind === "unsupported") {
      final({ kind: "unsupported", message: out.message, hotlines: await hotlineList(["1111", "1555"]) });
      return;
    }
    serviceIds = out.serviceIds;
    conditions = out.conditions;
  }
  if (signal.aborted) return;

  const ret = await timed("retrieve", () => retrieve({ serviceIds, conditions }), (v) => v.details);
  step(ret.record);
  if (!ret.value || signal.aborted) return;
  const retrieved = ret.value;

  // A failed plan does not stop the chain: post-process falls back to catalog order (Requirement 6.6).
  const plan = modelCalls < MAX_MODEL_CALLS
    ? (modelCalls++, await timed<PlanModelOutput>("plan", () => planStep(retrieved, signal), (v) => [
        { label: "การ์ดที่จัดลำดับ", value: `${v.cards.length} ใบ` },
        { label: "ขั้นตอนที่จัดลำดับ", value: `${v.cards.reduce((n, c) => n + c.steps.length, 0)} ขั้นตอน` },
      ]))
    : blocked("plan");
  if (signal.aborted) return;
  step(plan.record);

  const post = await timed("post_process", async () => postProcess(plan.value ?? null, retrieved), (v) => v.details);
  step(post.record);
  if (!post.value || signal.aborted) return;
  final({ kind: "plan", cards: post.value.cards });
}
