import "server-only";
import * as z from "zod";
import { voiceEnv } from "@/lib/env";

// Speech to text with the OpenAI model named in GPT_VOICE_MODEL. Runs before the pipeline:
// the text goes back to the message box for the resident to check, never straight into a step.
const ENDPOINT = "https://api.openai.com/v1/audio/transcriptions";
const TIMEOUT_MS = 20_000;
// No `prompt` hint on purpose: on silent audio a transcription model can echo the hint, which would put words in the resident's mouth.
const responseSchema = z.object({ text: z.string() });

export async function transcribe(
  audio: Blob,
  filename: string,
  signal: AbortSignal,
): Promise<{ ok: true; text: string } | { ok: false; status: number }> {
  let env: ReturnType<typeof voiceEnv>;
  try {
    env = voiceEnv();
  } catch {
    return { ok: false, status: 501 }; // not configured: the route turns this into a friendly message
  }
  const { OPENAI_API_KEY, GPT_VOICE_MODEL } = env;
  const form = new FormData();
  form.append("file", audio, filename);
  form.append("model", GPT_VOICE_MODEL);
  form.append("language", "th");
  form.append("response_format", "json");
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
    body: form,
    redirect: "error",
    signal: AbortSignal.any([AbortSignal.timeout(TIMEOUT_MS), signal]),
  });
  if (!res.ok) return { ok: false, status: res.status };
  const parsed = responseSchema.safeParse(await res.json());
  if (!parsed.success) throw new Error("transcription response did not match schema");
  return { ok: true, text: parsed.data.text.trim() };
}
