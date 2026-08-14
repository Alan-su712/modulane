import { NextResponse } from "next/server";

import { CheckoutValidationError } from "../../../lib/checkout/service";
import { startServerCheckout } from "../../../lib/checkout/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const checkout = await startServerCheckout(await request.json(), new URL(request.url).origin);
    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return NextResponse.json({ message: "结算信息无效。" }, { status: 400 });
    }
    return NextResponse.json({ message: "暂时无法创建结算，请稍后重试。" }, { status: 500 });
  }
}
