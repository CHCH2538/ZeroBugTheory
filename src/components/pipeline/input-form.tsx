"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/pipeline/icon";
import type { PipelineResponse, ServiceId, StepRecord, StreamLine } from "@/lib/pipeline/schema";
import { ResultPanel } from "@/components/pipeline/result-panel";
import { formatThaiDate } from "@/components/pipeline/plan-card";
import { STEP_TITLES } from "@/components/pipeline/step-row";
import { StepTrace } from "@/components/pipeline/step-trace";

type Msg = { role: "user" | "assistant"; content: string };
// One exchange in the thread: what the user said, the live step records, and the reply once it arrives.
type Turn = { id: number; said: string; records: StepRecord[]; response: PipelineResponse | null; done: boolean };

const SERVICES: { id: ServiceId; label: string }[] = [
  { id: "police_report_theft", label: "แจ้งความของหาย" },
  { id: "id_card_lost", label: "บัตรประชาชนหาย" },
  { id: "online_fraud", label: "โดนหลอกโอนเงิน" },
  { id: "id_card_expired", label: "บัตรประชาชนหมดอายุ" },
  { id: "dl_renew_5y", label: "ต่อใบขับขี่" },
  { id: "move_house", label: "ย้ายทะเบียนบ้าน" },
];
// The three demo services, shown as big cards before the first message. The other three stay in the fallback menu.
const SUGGESTIONS: { id: ServiceId; title: string; sub: string; icon: IconName }[] = [
  { id: "police_report_theft", title: "ของหาย / ถูกขโมย", sub: "แจ้งความที่ สน.", icon: "flag" },
  { id: "id_card_lost", title: "บัตรประชาชนหาย", sub: "ทำบัตรใหม่ที่สำนักงานเขต", icon: "card" },
  { id: "online_fraud", title: "โดนโกงออนไลน์", sub: "อายัดบัญชี + แจ้งความออนไลน์", icon: "shield" },
];
const MAX_TEXT = 500;
const MAX_MESSAGES = 10;

const MSG_NETWORK = "ส่งไม่สำเร็จ ข้อความของคุณยังอยู่ ลองส่งอีกครั้ง หรือเลือกเรื่องจากปุ่มด้านล่าง";
const MSG_SLOW = "ระบบตอบช้าหรือขัดข้อง ข้อความของคุณยังอยู่ เลือกเรื่องจากปุ่มได้เลย";
const MSG_429 = "ตอนนี้มีคนใช้เยอะ รอสักครู่แล้วกดส่งอีกครั้ง ข้อความของคุณยังอยู่";

// ---- Stream parsing: one hand-written guard for outside data ----
function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}
function isStreamLine(v: unknown): v is StreamLine {
  if (!isObj(v)) return false;
  if (v.type === "step") {
    const r = v.record;
    return isObj(r) && typeof r.name === "string" && typeof r.ok === "boolean" && typeof r.ms === "number" && Array.isArray(r.details);
  }
  if (v.type === "final") {
    const r = v.response;
    if (!isObj(r)) return false;
    if (r.kind === "question") return typeof r.question === "string" && Array.isArray(r.options);
    if (r.kind === "emergency") return Array.isArray(r.numbers);
    if (r.kind === "unsupported") return typeof r.message === "string" && Array.isArray(r.hotlines);
    if (r.kind === "plan")
      return (
        Array.isArray(r.cards) &&
        r.cards.every(
          (c: unknown) =>
            isObj(c) &&
            Array.isArray(c.steps) &&
            Array.isArray(c.documents) &&
            Array.isArray(c.offices) &&
            Array.isArray(c.hotlines) &&
            Array.isArray(c.reviewLabels) &&
            isObj(c.source) &&
            Array.isArray(c.source.urls) &&
            isObj(c.online),
        )
      );
  }
  return false;
}

export function InputForm({ footer }: { footer: ReactNode }) {
  const [text, setText] = useState("");
  const [history, setHistory] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const nextId = useRef(1);
  const lastTurnRef = useRef<HTMLLIElement>(null);
  const [status, setStatus] = useState("");
  const [alertText, setAlertText] = useState("");
  const [emptyMsg, setEmptyMsg] = useState("");
  const [fallback, setFallback] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const firstServiceRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (fallback) firstServiceRef.current?.focus();
  }, [fallback]);
  // A new turn scrolls into view; focus is left alone until the reply arrives (ResultPanel moves it once).
  useEffect(() => {
    lastTurnRef.current?.scrollIntoView({ block: "start" });
  }, [turns.length]);

  async function send(messages: Msg[], opts: { serviceId?: ServiceId; clearText?: boolean }) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const id = nextId.current++;
    const patch = (fn: (t: Turn) => Turn) => setTurns((ts) => ts.map((t) => (t.id === id ? fn(t) : t)));
    setTurns((ts) => [...ts, { id, said: messages.at(-1)?.content ?? "", records: [], response: null, done: false }]);
    setAlertText("");
    setEmptyMsg("");
    setFallback(false);
    setStatus("กำลังคิด…");
    const sentText = opts.clearText ? text : "";
    const fail = (message: string, showMenu: boolean) => {
      // A turn with no step output was never really answered: drop its bubble, the text goes back in the box.
      setTurns((ts) => ts.flatMap((t) => (t.id !== id ? [t] : t.records.length ? [{ ...t, done: true }] : [])));
      setAlertText(message);
      setStatus("");
      setFallback(showMenu);
      if (sentText) setText((t) => t || sentText); // text was cleared on accept; put it back
    };
    try {
      const res = await fetch("/api/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, ...(opts.serviceId ? { serviceId: opts.serviceId } : {}) }),
      });
      if (res.status === 429) return fail(MSG_429, false);
      if (res.status === 400) {
        const body: unknown = await res.json().catch(() => null);
        const msg = isObj(body) && isObj(body.error) && typeof body.error.message === "string" ? body.error.message : null;
        return fail(msg ?? "ข้อความนี้ส่งไม่ได้ ลองแก้ข้อความแล้วส่งอีกครั้ง", false);
      }
      if (!res.ok || !res.body) return fail(MSG_SLOW, true);
      if (opts.clearText) setText(""); // server accepted the request

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      // an object, so TypeScript does not narrow the fields to null across the closure
      const got: { final: PipelineResponse | null; failedStep: StepRecord | null } = { final: null, failedStep: null };
      const handle = (line: string) => {
        if (!line.trim()) return;
        let parsed: unknown;
        try {
          parsed = JSON.parse(line);
        } catch {
          return;
        }
        if (!isStreamLine(parsed)) return;
        if (parsed.type === "step") {
          const rec = parsed.record;
          patch((t) => ({ ...t, records: [...t.records, rec] }));
          if (!rec.ok) got.failedStep = rec;
        } else {
          got.final = parsed.response;
        }
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        lines.forEach(handle);
      }
      handle(buf + decoder.decode());

      const failed = got.failedStep;
      if (failed) {
        return fail(`ขั้น “${STEP_TITLES[failed.name]}” ไม่สำเร็จ ผลของขั้นก่อนหน้ายังอยู่ด้านบน ลองส่งอีกครั้ง หรือเลือกเรื่องจากปุ่มได้เลย`, true);
      }
      const reply = got.final;
      if (!reply) return fail(MSG_SLOW, true);

      patch((t) => ({ ...t, response: reply, done: true }));
      if (reply.kind === "question") {
        setHistory([...messages, { role: "assistant" as const, content: reply.question }].slice(-MAX_MESSAGES));
        setStatus(reply.question);
      } else if (reply.kind === "plan") {
        setHistory([]);
        const n = (reply.cards.find((c) => c.role === "main") ?? reply.cards[0])?.steps.length ?? 0;
        setStatus(`ได้แผนแล้ว มี ${n} ขั้น`);
      } else if (reply.kind === "emergency") {
        setHistory([]);
        setStatus("");
        setAlertText("ถ้าอยู่ในอันตราย โทร 191 ตอนนี้");
      } else {
        setHistory(messages);
        setStatus("ยังไม่รองรับเรื่องนี้ ดูเบอร์โทรที่แสดงให้ได้เลย");
      }
    } catch (err) {
      console.error("pipeline request failed", err);
      fail(MSG_NETWORK, true);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function submitText() {
    if (busyRef.current) return;
    const content = text.trim();
    if (!content) {
      setEmptyMsg("ยังไม่ได้พิมพ์อะไร เล่าเรื่องที่เกิดขึ้นสั้น ๆ หรือกดปุ่มเรื่องที่ต้องการ");
      textRef.current?.focus();
      return;
    }
    void send([...history, { role: "user" as const, content }].slice(-MAX_MESSAGES), { clearText: true });
  }

  function chooseOption(option: string) {
    void send([...history, { role: "user" as const, content: option.slice(0, MAX_TEXT) }].slice(-MAX_MESSAGES), {});
  }

  function pickService(s: { id: ServiceId; label: string }) {
    if (busyRef.current) return;
    void send([{ role: "user", content: s.label }], { serviceId: s.id });
  }

  const latestVerified = turns
    .flatMap((t) => (t.response?.kind === "plan" ? t.response.cards.map((c) => c.source.lastVerified) : []))
    .sort()
    .at(-1);
  const lastId = turns.at(-1)?.id;

  return (
    <div className="chat">
      {turns.length === 0 ? (
        <section aria-labelledby="welcome-h" className="grid gap-6">
          <div className="grid gap-2">
            <h2 id="welcome-h" className="t-h2 font-semibold">
              มีเรื่องอะไรให้ช่วยคะ
            </h2>
            <p className="t-body-lg text-muted">เล่ามาได้เลยค่ะ เราจะบอกว่าต้องไปที่ไหน เตรียมอะไร ให้ไปครั้งเดียวจบ</p>
          </div>
          <nav aria-labelledby="suggest-h" className="grid gap-3">
            <h3 id="suggest-h" className="text-center text-muted">
              หรือเลือกเรื่องที่ใกล้เคียง
            </h3>
            <ul className="grid gap-3">
              {SUGGESTIONS.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className="suggest m-press m-hover"
                    aria-disabled={busy}
                    onClick={() => pickService({ id: s.id, label: s.title })}
                  >
                    <span className="text-accent-ink">
                      <Icon name={s.icon} />
                    </span>
                    <span className="grid text-left">
                      <span className="t-body-lg font-semibold">{s.title}</span>
                      <span className="t-small text-muted">{s.sub}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </section>
      ) : (
        <section aria-labelledby="thread-h" className="grid gap-4">
          <h2 id="thread-h" className="sr-only">
            บทสนทนา
          </h2>
          <ol className="grid gap-6">
            {turns.map((t) => {
              const latest = t.id === lastId;
              return (
                <li key={t.id} ref={latest ? lastTurnRef : undefined} className="grid gap-3 scroll-mt-4">
                  <div className="bubble-user m-enter">
                    <span className="sr-only">คุณ: </span>
                    {t.said}
                  </div>
                  <div className="grid gap-3">
                    <p className="sr-only">ระบบตอบ:</p>
                    <ResultPanel response={t.response} busy={busy} active={latest} onChoose={chooseOption} />
                    <details className="trace" open={!t.done || latest}>
                      <summary className="trace-summary m-press">
                        {t.done ? "ดูขั้นตอนที่ระบบทำ" : "กำลังคิด… ดูขั้นตอนที่ระบบทำ"}
                      </summary>
                      <div className="pt-3">
                        <StepTrace records={t.records} loading={!t.done} />
                      </div>
                    </details>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <div className={`composer grid gap-3 ${turns.length ? "composer-pinned" : ""}`}>
        <div
          role="alert"
          className={alertText ? "rounded-[var(--radius-control)] border-2 border-danger-ink bg-field p-4 font-semibold" : undefined}
        >
          {alertText ? <span aria-hidden="true">✕ </span> : null}
          {alertText}
        </div>

        {fallback ? (
          <nav aria-labelledby="services-h" className="grid gap-2">
            <h2 id="services-h" className="t-body-lg font-semibold">
              เลือกเรื่องจากปุ่มได้เลย
            </h2>
            <ul className="grid gap-[var(--target-gap)] sm:grid-cols-2">
              {SERVICES.map((s, i) => (
                <li key={s.id}>
                  <button
                    ref={i === 0 ? firstServiceRef : undefined}
                    type="button"
                    className="btn m-press m-hover w-full"
                    aria-disabled={busy}
                    onClick={() => pickService(s)}
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <form
          className="grid gap-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submitText();
          }}
        >
          <label htmlFor="msg" className="t-small font-semibold">
            {turns.length ? "พิมพ์ข้อความ หรือตอบคำถามตรงนี้" : "พิมพ์เล่าเรื่องตรงนี้ก็ได้ค่ะ"}
          </label>
          <div className="flex flex-wrap items-stretch gap-[var(--target-gap)]">
            <textarea
              id="msg"
              ref={textRef}
              className="field min-w-[6rem] flex-1 resize-none"
              rows={1}
              maxLength={MAX_TEXT}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (emptyMsg) setEmptyMsg("");
              }}
              onKeyDown={(e) => {
                // Enter sends, Shift+Enter is a new line. Never while a Thai IME is still composing.
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submitText();
                }
              }}
              aria-describedby={emptyMsg ? "msg-hint msg-empty" : "msg-hint"}
              aria-invalid={emptyMsg ? true : undefined}
            />
            <button
              type="submit"
              className="btn btn-primary send-btn m-press"
              aria-disabled={busy}
              onClick={(e) => {
                if (busy) e.preventDefault();
              }}
            >
              <Icon name="send" />
              {busy ? "กำลังคิด…" : "ส่ง"}
            </button>
          </div>
          <p id="msg-hint" className="t-small text-muted">
            ไม่เกิน {MAX_TEXT} ตัวอักษร กด Enter เพื่อส่ง
          </p>
          {emptyMsg ? (
            <p id="msg-empty" className="font-semibold text-danger-ink">
              <span aria-hidden="true">✕ </span>
              {emptyMsg}
            </p>
          ) : null}
        </form>
      </div>

      <p role="status" className="sr-only">
        {status}
      </p>

      <footer className="notice t-small">
        {footer}
        {latestVerified ? <p>ข้อมูลหน่วยงานตรวจล่าสุดเมื่อ {formatThaiDate(latestVerified)}</p> : null}
      </footer>
    </div>
  );
}
