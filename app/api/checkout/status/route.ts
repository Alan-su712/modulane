import { NextResponse } from "next/server";

import { createOrderRepository } from "../../../../lib/orders/server-repository";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId?.startsWith("cs_")) return NextResponse.json({ status: "not_found" }, { status: 404 });

  const order = await createOrderRepository().findByStripeCheckoutSessionId(sessionId);
  if (!order) return NextResponse.json({ status: "not_found" }, { status: 404 });

  return NextResponse.json({ public_reference: order.public_reference, status: order.status }, { headers: { "Cache-Control": "no-store" } });
}
