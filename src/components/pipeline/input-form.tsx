"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { PipelineResponse, ServiceId, StepRecord, StreamLine } from "@/lib/pipeline/schema";
import { ResultPanel } from "@/components/pipeline/result-panel";
import { formatThaiDate } from "@/components/pipeline/plan-card";
import { STEP_TITLES } from "@/components/pipeline/step-row";
import { StepTrace } from "@/components/pipeline/step-trace";

type Msg = { role: "user" | "assistant"; content: string };

const SERVICES: { id: ServiceId; label: string }[] = [
  { id: "police_report_theft", label: "แจ้งความของหาย" },
  { id: "id_card_lost", label: "บัตรประชาชนหาย" },
  { id: "online_fraud", label: "โดนหลอกโอนเงิน" },
  { id: "id_card_expired", label: "บัตรประชาชนหมดอายุ" },
  { id: "dl_renew_5y", label: "ต่อใบขับขี่" },
  { id: "move_house", label: "ย้ายทะเบียนบ้าน" },
];
const EXAMPLES = ["เมื่อกี้โดนหลอกโอนเงินไป 5,000", "บัตรประชาชนยายหาย ต้องทำยังไง"];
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

// ---- Speech input: record in the browser, the server turns it into text (POST /api/transcribe) ----
const MAX_RECORD_MS = 60_000; // keeps one upload well under the host's 4.5 MB cap
const noopSubscribe = () => () => {};
// shortcut: voice input hidden on request (button, consent hint, transcript note). Set true to bring it back; /api/transcribe still exists.
const SPEECH_INPUT_ON = false;
const hasSpeechInput = () =>
  SPEECH_INPUT_ON &&
  typeof window !== "undefined" && typeof MediaRecorder === "function" && typeof navigator.mediaDevices?.getUserMedia === "function";
type Voice = "idle" | "recording" | "transcribing";
type Recording = { rec: MediaRecorder; stream: MediaStream; timer: number; keep: boolean };

export function InputForm({ footer }: { footer: ReactNode }) {
  const [text, setText] = useState("");
  const [history, setHistory] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [records, setRecords] = useState<StepRecord[]>([]);
  const [response, setResponse] = useState<PipelineResponse | null>(null);
  const [replyId, setReplyId] = useState(0);
  const [status, setStatus] = useState("");
  const [alertText, setAlertText] = useState("");
  const [emptyMsg, setEmptyMsg] = useState("");
  const [fallback, setFallback] = useState(false);
  const [voice, setVoice] = useState<Voice>("idle");
  const [voiceNote, setVoiceNote] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);
  const firstServiceRef = useRef<HTMLButtonElement>(null);
  const recRef = useRef<Recording | null>(null);
  const voiceOk = useSyncExternalStore(noopSubscribe, hasSpeechInput, () => false);

  useEffect(() => {
    if (fallback) firstServiceRef.current?.focus();
  }, [fallback]);
  useEffect(() => () => stopRecording(false), []);

  async function send(messages: Msg[], opts: { serviceId?: ServiceId; clearText?: boolean }) {
    if (busyRef.current) return;
    busyRef.current = true;
    stopRecording(false); // sending now: a half-finished recording is dropped, never sent later
    setVoiceNote("");
    setBusy(true);
    setRecords([]);
    setResponse(null);
    setAlertText("");
    setEmptyMsg("");
    setFallback(false);
    setStatus("กำลังคิด…");
    const sentText = opts.clearText ? text : "";
    const fail = (message: string, showMenu: boolean) => {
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
          setRecords((prev) => [...prev, rec]);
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

      setResponse(reply);
      setReplyId((n) => n + 1);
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

  // keep = true: turn what was recorded into text. false: throw it away (send pressed, page left).
  function stopRecording(keep: boolean) {
    const r = recRef.current;
    if (!r) return;
    recRef.current = null;
    r.keep = keep;
    window.clearTimeout(r.timer);
    if (r.rec.state !== "inactive") r.rec.stop();
    r.stream.getTracks().forEach((t) => t.stop());
    setVoice(keep ? "transcribing" : "idle");
  }

  async function transcribeAudio(audio: Blob) {
    setVoice("transcribing");
    setStatus("กำลังแปลงเสียงเป็นข้อความ…");
    try {
      const form = new FormData();
      form.append("audio", audio);
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const body: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = isObj(body) && isObj(body.error) && typeof body.error.message === "string" ? body.error.message : null;
        setAlertText(msg ?? "แปลงเสียงไม่ได้ตอนนี้ พิมพ์แทนหรือกดปุ่มเรื่องที่ต้องการได้เลย");
        setStatus("");
        return;
      }
      if (!isObj(body) || typeof body.text !== "string" || typeof body.ms !== "number") throw new Error("bad transcribe body");
      const said = body.text.trim();
      if (!said) {
        setAlertText("ไม่ได้ยินเสียงพูด ลองกดแล้วพูดอีกครั้ง หรือพิมพ์แทนได้เลย");
        setStatus("");
        return;
      }
      setText((t) => `${t}${t && !t.endsWith(" ") ? " " : ""}${said}`.slice(0, MAX_TEXT));
      setEmptyMsg("");
      const seconds = (body.ms / 1000).toFixed(1);
      setVoiceNote(`แปลงเสียงเป็นข้อความแล้ว ใช้เวลา ${seconds} วินาที ตรวจและแก้ข้อความในช่องได้ก่อนกด “ส่งเรื่องนี้”`);
      setStatus("แปลงเสียงแล้ว ตรวจข้อความในช่องก่อนกดส่ง");
      textRef.current?.focus();
    } catch (err) {
      console.error("transcribe request failed", err);
      setAlertText("แปลงเสียงไม่ได้ตอนนี้ พิมพ์แทนหรือกดปุ่มเรื่องที่ต้องการได้เลย");
      setStatus("");
    } finally {
      setVoice("idle");
    }
  }

  async function toggleVoice() {
    if (voice === "transcribing") return;
    if (voice === "recording") return stopRecording(true);
    setAlertText("");
    setVoiceNote("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      setAlertText(
        name === "NotAllowedError" || name === "SecurityError"
          ? "ใช้ไมโครโฟนไม่ได้ เพราะยังไม่ได้อนุญาต พิมพ์แทนได้เลย"
          : name === "NotFoundError"
            ? "ไม่พบไมโครโฟน พิมพ์แทนได้เลย"
            : "เปิดไมโครโฟนไม่สำเร็จ พิมพ์แทนหรือกดปุ่มเรื่องที่ต้องการได้เลย",
      );
      return;
    }
    try {
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      const r: Recording = { rec, stream, keep: false, timer: window.setTimeout(() => stopRecording(true), MAX_RECORD_MS) };
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        if (!r.keep) return;
        const audio = new Blob(chunks, { type: rec.mimeType || chunks[0]?.type || "" });
        if (audio.size === 0) {
          setVoice("idle");
          setStatus("");
          setAlertText("ไม่ได้ยินเสียงพูด ลองกดแล้วพูดอีกครั้ง หรือพิมพ์แทนได้เลย");
          return;
        }
        void transcribeAudio(audio);
      };
      recRef.current = r;
      rec.start();
      setVoice("recording");
      setStatus("กำลังอัดเสียง… พูดได้เลย กดอีกครั้งเมื่อพูดจบ");
    } catch (err) {
      console.error("recorder start failed", err);
      stream.getTracks().forEach((t) => t.stop());
      setAlertText("อัดเสียงไม่สำเร็จ พิมพ์แทนหรือกดปุ่มเรื่องที่ต้องการได้เลย");
    }
  }

  const latestVerified =
    response?.kind === "plan" ? response.cards.map((c) => c.source.lastVerified).sort().at(-1) : undefined;

  return (
    <>
      <section aria-labelledby="input-h" className="grid gap-4">
        <h2 id="input-h" className="t-h2">
          เล่าเรื่องที่เกิดขึ้น
        </h2>
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submitText();
          }}
        >
          <label htmlFor="msg" className="t-body-lg font-semibold">
            เล่าเรื่องของคุณ
          </label>
          <p id="msg-hint" className="t-small text-muted">
            พิมพ์สั้น ๆ ไม่เกิน {MAX_TEXT} ตัวอักษร เช่น ของหาย บัตรหาย หรือโดนหลอก
          </p>
          <textarea
            id="msg"
            ref={textRef}
            className="field"
            rows={3}
            maxLength={MAX_TEXT}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (emptyMsg) setEmptyMsg("");
            }}
            aria-describedby={emptyMsg ? "msg-hint msg-empty" : "msg-hint"}
            aria-invalid={emptyMsg ? true : undefined}
          />
          {emptyMsg ? (
            <p id="msg-empty" className="font-semibold text-danger-ink">
              <span aria-hidden="true">✕ </span>
              {emptyMsg}
            </p>
          ) : null}
          <div className="stack">
            <button
              type="submit"
              className="btn btn-primary m-press"
              aria-disabled={busy}
              onClick={(e) => {
                if (busy) e.preventDefault();
              }}
            >
              {busy ? "กำลังทำงาน…" : "ส่งเรื่องนี้"}
            </button>
            {voiceOk ? (
              <button
                type="button"
                className="btn m-press m-hover"
                aria-pressed={voice === "recording"}
                aria-disabled={voice === "transcribing"}
                onClick={() => void toggleVoice()}
              >
                {voice === "recording" ? "พูดจบแล้ว" : voice === "transcribing" ? "กำลังแปลงเสียง…" : "พูดแทนพิมพ์"}
              </button>
            ) : null}
          </div>
          {voiceNote ? (
            <p className="t-small text-ok-ink">
              <span aria-hidden="true">✓ </span>
              {voiceNote}
            </p>
          ) : null}
          {voiceOk ? (
            <p className="t-small text-muted">
              เสียงที่พูดจะถูกส่งไปให้บริการแปลงเสียงเป็นข้อความของ OpenAI แล้วข้อความจะขึ้นในช่องด้านบนให้แก้ได้ พูดได้ครั้งละไม่เกิน 1 นาที ยังไม่ส่งเรื่องจนกว่าคุณจะกด “ส่งเรื่องนี้”
            </p>
          ) : null}
        </form>

        <div>
          <h3 className="t-body-lg font-semibold">ลองใช้ตัวอย่าง</h3>
          <ul className="stack mt-1">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button
                  type="button"
                  className="btn m-press m-hover"
                  onClick={() => {
                    setText(ex);
                    setEmptyMsg("");
                    textRef.current?.focus();
                  }}
                >
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-labelledby="services-h">
          <h3 id="services-h" className="t-body-lg font-semibold">
            {fallback ? "เลือกเรื่องจากปุ่มได้เลย" : "หรือเลือกเรื่องจากปุ่ม"}
          </h3>
          <ul className="mt-1 grid gap-[var(--target-gap)] sm:grid-cols-2">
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

        <div
          role="alert"
          className={alertText ? "rounded-[var(--radius-control)] border-2 border-danger-ink p-4 font-semibold" : undefined}
        >
          {alertText}
        </div>
      </section>

      <section aria-labelledby="trace-h" className="grid gap-4">
        <h2 id="trace-h" className="t-h2">
          ขั้นตอนที่ระบบทำ
        </h2>
        <StepTrace records={records} loading={busy} />
      </section>

      <ResultPanel key={replyId} response={response} busy={busy} onChoose={chooseOption} />

      <p role="status" className="sr-only">
        {status}
      </p>

      <footer className="t-small text-muted border-t border-line pt-4">
        {footer}
        {latestVerified ? <p>ข้อมูลหน่วยงานตรวจล่าสุดเมื่อ {formatThaiDate(latestVerified)}</p> : null}
      </footer>
    </>
  );
}
