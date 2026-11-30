import type { StepName, StepRecord } from "@/lib/pipeline/schema";
import { StepRow, type RowState } from "@/components/pipeline/step-row";

const ORDER: StepName[] = ["pre_process", "understand", "retrieve", "plan", "post_process"];

// A row with no record is "running" only while the stream is open and every earlier step has reported.
// shortcut: the server decides which steps run; rows it never reports show "ไม่ได้ใช้ขั้นนี้" once the stream ends.
export function StepTrace({ records, loading }: { records: StepRecord[]; loading: boolean }) {
  const byName = new Map(records.map((r) => [r.name, r]));
  const lastIdx = Math.max(-1, ...records.map((r) => ORDER.indexOf(r.name)));
  const started = loading || records.length > 0;
  return (
    <ol className="grid gap-[var(--target-gap)]">
      {ORDER.map((name, i) => {
        const record = byName.get(name);
        let state: RowState;
        if (record) state = record.ok ? "done" : "failed";
        else if (!started) state = "waiting";
        else if (!loading || i < lastIdx) state = "skipped";
        else state = i === lastIdx + 1 ? "running" : "waiting";
        return <StepRow key={name} name={name} state={state} record={record} />;
      })}
    </ol>
  );
}
