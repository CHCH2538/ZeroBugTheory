import type { TranscribeResult } from "@/lib/pipeline/schema";
import { transcribe } from "@/lib/pipeline/steps/transcribe";

const MAX_BYTES = 4 * 1024 * 1024; // the host rejects bodies over 4.5 MB
const MAX_TEXT = 500; // same cap as a typed message
const MSG_BAD = "อ่านเสียงที่ส่งมาไม่ได้ ลองกดแล้วพูดอีกครั้ง หรือพิมพ์แทนได้เลย";
const MSG_BUSY = "ตอนนี้มีคนใช้เยอะ รอสักครู่แล้วลองพูดอีกครั้ง หรือพิมพ์แทนได้เลย";
const MSG_DOWN = "แปลงเสียงไม่ได้ตอนนี้ พิมพ์แทนหรือกดปุ่มเรื่องที่ต้องการได้เลย";

const MSG_OFF = "ปุ่มพูดยังใช้ไม่ได้ในตอนนี้ (ยังไม่ได้ตั้งค่าบริการแปลงเสียง) พิมพ์แทนหรือกดปุ่มเรื่องที่ต้องการได้เลย";
function fail(message: string, status: number) {
  return Response.json({ error: { message } }, { status });
}

// Identify the audio container by its first bytes, not by the declared type or file name.
function sniff(b: Uint8Array): { ext: string; type: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return { ext: "webm", type: "audio/webm" };
  if (ascii(0, 4) === "OggS") return { ext: "ogg", type: "audio/ogg" };
  if (ascii(4, 8) === "ftyp") return { ext: "mp4", type: "audio/mp4" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WAVE") return { ext: "wav", type: "audio/wav" };
  return null;
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES + 64 * 1024) return fail(MSG_BAD, 400);
  let audio: FormDataEntryValue | null;
  try {
    audio = (await request.formData()).get("audio");
  } catch {
    return fail(MSG_BAD, 400);
  }
  if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_BYTES) {
    console.error("transcribe input rejected: missing, empty or too large");
    return fail(MSG_BAD, 400);
  }
  const bytes = new Uint8Array(await audio.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) {
    console.error("transcribe input rejected: unknown audio format");
    return fail(MSG_BAD, 400);
  }
  const started = Date.now();
  try {
    const result = await transcribe(new Blob([bytes], { type: kind.type }), `speech.${kind.ext}`, request.signal);
    if (!result.ok) {
      console.error("transcribe failed: provider status", result.status);
      if (result.status === 501) return fail(MSG_OFF, 503);
      return result.status === 429 ? fail(MSG_BUSY, 429) : fail(MSG_DOWN, 502);
    }
    const body: TranscribeResult = { text: result.text.slice(0, MAX_TEXT), ms: Date.now() - started };
    console.log("transcribe", { ms: body.ms, chars: body.text.length, format: kind.ext });
    return Response.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    // Never the audio or the text in logs.
    console.error("transcribe crashed:", error instanceof Error ? `${error.name}: ${error.message.slice(0, 200)}` : "Error");
    return fail(MSG_DOWN, 502);
  }
}
