import { NextResponse } from "next/server";
import { saveContactMessage, validateContactPayload } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const CONTACT_LIMIT = 6;
const CONTACT_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const limit = rateLimit(`contact:${clientIp(request)}`, CONTACT_LIMIT, CONTACT_WINDOW_MS);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "rate_limited", retryAfter: limit.retryAfterSeconds },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "validation", fields: { message: "invalid" } },
      { status: 400 },
    );
  }

  const parsed = validateContactPayload(payload);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: "validation", fields: parsed.fields }, { status: 400 });
  }

  const saved = await saveContactMessage(parsed.draft);
  if (saved === "unavailable") {
    return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  }
  if (saved !== "ok") return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
