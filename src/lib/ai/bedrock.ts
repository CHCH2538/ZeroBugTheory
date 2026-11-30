import "server-only";
import { BedrockRuntimeClient, ConverseCommand, type Message, type ToolInputSchema } from "@aws-sdk/client-bedrock-runtime";
import * as z from "zod";
import { AWS_REGION, BEDROCK_MODEL_ID } from "@/lib/env";

export const bedrock = new BedrockRuntimeClient({ region: AWS_REGION });

const TIMEOUT_MS = 15_000;
const TOOL_NAME = "respond";

// The SDK wants a smithy DocumentType; the JSON Schema is plain JSON, so a round trip satisfies the type.
const toDocument = (schema: object): ToolInputSchema.JsonMember["json"] => JSON.parse(JSON.stringify(schema));

type Msg = { role: "user" | "assistant"; content: string };

// One structured-output call: a single forced tool whose input schema is the zod schema.
// A schema or semantic failure is retried once with the error appended.
// `check` returns a problem description, or null when the output is acceptable.
export async function callStructured<S extends z.ZodType>(opts: {
  system: string;
  messages: Msg[];
  schema: S;
  maxTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
  check?: (value: z.infer<S>) => string | null;
}): Promise<z.infer<S>> {
  const toJson = (m: Msg): Message => ({ role: m.role, content: [{ text: m.content }] });
  let messages = opts.messages.map(toJson);
  let lastProblem = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const timeout = AbortSignal.timeout(opts.timeoutMs ?? TIMEOUT_MS);
    const signal = opts.signal ? AbortSignal.any([timeout, opts.signal]) : timeout;
    let value: z.infer<S> | null = null;
    try {
      const res = await bedrock.send(
        new ConverseCommand({
          modelId: BEDROCK_MODEL_ID,
          system: [{ text: `${opts.system}\n\nAlways answer by calling the tool "${TOOL_NAME}". Do not reply with plain text.` }],
          messages,
          inferenceConfig: { maxTokens: opts.maxTokens ?? 2048 },
          toolConfig: {
            tools: [{ toolSpec: { name: TOOL_NAME, description: "Return the answer in this exact shape.", inputSchema: { json: toDocument(z.toJSONSchema(opts.schema)) } } }],
            // shortcut: the configured model rejects forced tool_choice, so "auto" + instruction; zod still validates. Switch back to { tool } on a model that allows it.
            toolChoice: { auto: {} },
          },
        }),
        { abortSignal: signal },
      );
      console.log("model call", { stop: res.stopReason, out: res.usage?.outputTokens });
      if (res.stopReason === "max_tokens" || res.stopReason === "content_filtered" || res.stopReason === "guardrail_intervened") {
        throw new Error(`stop_reason ${res.stopReason}`);
      }
      const toolUse = res.output?.message?.content?.find((b) => b.toolUse?.name === TOOL_NAME)?.toolUse;
      if (!toolUse) throw new Error("no tool output");
      const parsed = opts.schema.safeParse(toolUse.input);
      if (parsed.success) {
        value = parsed.data;
        lastProblem = opts.check?.(value) ?? "";
      } else {
        lastProblem = parsed.error.message;
      }
    } catch (error) {
      if (signal.aborted) throw error; // timeout or client gone: no retry
      lastProblem = error instanceof Error ? error.message : "unknown error";
      value = null;
    }
    if (value !== null && lastProblem === "") return value;
    messages = [...opts.messages.map(toJson), { role: "user", content: [{ text: `ผลก่อนหน้าไม่ถูกต้อง: ${lastProblem.slice(0, 300)} กรุณาตอบใหม่ให้ถูกต้องตามรูปแบบ` }] }];
  }
  throw new Error(`model output rejected: ${lastProblem.slice(0, 200)}`);
}
