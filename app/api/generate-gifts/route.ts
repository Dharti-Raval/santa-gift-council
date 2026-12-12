import { NextResponse } from "next/server";
import { AiError, generateGifts } from "@/lib/ai";
import { InputSchema } from "@/lib/schema";
import { clientIp, rateLimit } from "@/lib/guard";

export const maxDuration = 60;

export async function POST(req: Request) {
  // Per-IP rate limit (in-memory, per server instance) and request size cap.
  // Same-origin only: blocks other websites from using this API from visitors' browsers.
  const origin = req.headers.get("origin"), host = req.headers.get("host");
  if (origin && host) { try { if (new URL(origin).host !== host) throw 0; } catch { return NextResponse.json({ error: "Forbidden origin." }, { status: 403 }); } }
  const ip = clientIp(req);
  const wait = rateLimit(ip);
  if (wait) return NextResponse.json({ error: `Too many requests. Please wait ${wait}s and try again.` }, { status: 429, headers: { "Retry-After": String(wait) } });
  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > 8_000) return NextResponse.json({ error: "Request too large." }, { status: 413 });
    body = JSON.parse(text);
  } catch { return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 }); }
  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues.map((i) => i.message).join(". ") }, { status: 400 });
  }
  try {
    return NextResponse.json(await generateGifts(parsed.data));
  } catch (e) {
    // Log only error type and code. Never log request bodies, prompts, headers or provider responses.
    const code = e instanceof AiError ? e.code : "INTERNAL";
    console.error("generate-gifts failed:", code);
    const quality = ["SCHEMA", "BUDGET", "AVOID", "DEBATE", "VERDICT", "MALFORMED"].includes(code);
    const msg = quality ? "The elves' answer failed our quality checks after several tries. Please try again or use demo mode."
      : e instanceof AiError ? e.message : "Something went wrong on our side. Please try again or use demo mode.";
    return NextResponse.json({ error: msg, code }, { status: 502 });
  }
}
