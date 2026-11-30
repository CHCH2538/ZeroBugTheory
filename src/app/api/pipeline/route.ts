import { pipelineInputSchema, type StreamLine } from "@/lib/pipeline/schema";

const NDJSON = { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" };

function badRequest(message: string, status = 400) {
  return Response.json({ error: { message } }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("อ่านข้อความที่ส่งมาไม่ได้ ลองพิมพ์อีกครั้ง");
  }
  const parsed = pipelineInputSchema.safeParse(body);
  if (!parsed.success) {
    // Zod issues stay on the server; the resident gets one short line.
    console.error("pipeline input rejected:", parsed.error.issues.map((i) => i.path.join(".") + ":" + i.code).join(", "));
    return badRequest("กรุณาพิมพ์ข้อความ (ไม่เกิน 500 ตัวอักษรต่อข้อความ) แล้วลองอีกครั้ง");
  }

  // Loaded after validation so bad input gets its friendly 400 even if env is broken.
  const { runPipeline } = await import("@/lib/pipeline/run");
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (line: StreamLine) => {
        try {
          controller.enqueue(encoder.encode(JSON.stringify(line) + "\n"));
        } catch {
          // Client went away; the abort signal stops the pipeline.
        }
      };
      try {
        await runPipeline(parsed.data, send, request.signal);
      } catch (error) {
        // runPipeline reports step failures itself; this is only an unexpected throw. Never send detail.
        console.error("pipeline crashed:", error instanceof Error ? error.name : "Error");
        send({
          type: "step",
          record: {
            name: "pre_process",
            startedAt: Date.now(),
            ms: 0,
            ok: false,
            details: [],
            error: "ระบบขัดข้องชั่วคราว ลองอีกครั้ง หรือเลือกบริการจากเมนู",
          },
        });
      } finally {
        try {
          controller.close();
        } catch {
          // already closed
        }
      }
    },
  });
  return new Response(stream, { headers: NDJSON });
}
