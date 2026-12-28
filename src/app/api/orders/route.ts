import { NextResponse } from "next/server";
import { createOrder, validateOrderPayload } from "@/lib/orders";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "validation", fields: { items: "empty_cart" } },
      { status: 400 },
    );
  }

  const parsed = validateOrderPayload(payload);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: "validation", fields: parsed.fields }, { status: 400 });
  }

  const result = await createOrder(parsed.draft);
  if (result.ok) {
    return NextResponse.json({ ok: true, orderNumber: result.orderNumber }, { status: 201 });
  }
  if (result.error === "stock") {
    return NextResponse.json({ ok: false, error: "stock", problems: result.problems }, { status: 409 });
  }
  return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
}
