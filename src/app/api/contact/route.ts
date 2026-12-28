import { NextResponse } from "next/server";
import { saveContactMessage, validateContactPayload } from "@/lib/orders";

export async function POST(request: Request) {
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
  if (!saved) return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
