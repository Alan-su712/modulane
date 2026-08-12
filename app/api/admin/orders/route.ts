import { NextResponse } from "next/server";

import { getAdminAuthState } from "../../../../lib/admin/server-access";
import { toAdminOrderDto } from "../../../../lib/orders/dto";
import { createOrderRepository } from "../../../../lib/orders/server-repository";

export async function GET() {
  const state = await getAdminAuthState();
  if (state.kind === "unauthenticated") return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (state.kind === "forbidden") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (state.kind !== "authorized") return NextResponse.json({ error: "admin_not_configured" }, { status: 503 });

  try {
    const records = await createOrderRepository().findAllForAdmin();
    return NextResponse.json(records.map((record) => toAdminOrderDto(record)));
  } catch {
    return NextResponse.json({ error: "orders_unavailable" }, { status: 503 });
  }
}
