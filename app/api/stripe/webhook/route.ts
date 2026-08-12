import { NextResponse } from "next/server";

import { processServerStripeWebhook } from "../../../../lib/checkout/webhook-server";
import { StripeWebhookConfigurationError, StripeWebhookVerificationError } from "../../../../lib/stripe/webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();

  try {
    await processServerStripeWebhook(rawBody, request.headers.get("stripe-signature"));
    return NextResponse.json({ received: true });
  } catch (error) {
    if (error instanceof StripeWebhookVerificationError) {
      return NextResponse.json({ message: "Webhook 签名或载荷无效。" }, { status: 400 });
    }
    if (error instanceof StripeWebhookConfigurationError) {
      return NextResponse.json({ message: "Webhook 服务端配置缺失。" }, { status: 500 });
    }
    return NextResponse.json({ message: "暂时无法处理 Webhook。" }, { status: 500 });
  }
}
