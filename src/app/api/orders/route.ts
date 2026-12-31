import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/accounts";
import { createOrder, validateOrderPayload } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const ORDER_LIMIT = 12;
const ORDER_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const limit = rateLimit(`orders:${clientIp(request)}`, ORDER_LIMIT, ORDER_WINDOW_MS);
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
      { ok: false, error: "validation", fields: { items: "empty_cart" } },
      { status: 400 },
    );
  }

  const parsed = validateOrderPayload(payload);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: "validation", fields: parsed.fields }, { status: 400 });
  }

  // An order placed while logged in is attached to the customer account (guest checkout stays OK).
  const account = await getCurrentAccount();
  const result = await createOrder(parsed.draft, account?.id ?? null);
  if (result.ok) {
    return NextResponse.json({ ok: true, orderNumber: result.orderNumber }, { status: 201 });
  }
  if (result.error === "stock") {
    return NextResponse.json({ ok: false, error: "stock", problems: result.problems }, { status: 409 });
  }
  if (result.error === "unavailable") {
    return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  }
  return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
}
