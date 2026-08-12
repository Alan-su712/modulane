import Stripe from "stripe";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { StripeWebhookVerificationError, verifyStripeWebhookEvent } from "./webhook";

const signingSecret = "whsec_test_signature";
const stripe = new Stripe("sk_test_signature");

function createSignedPayload() {
  const rawBody = JSON.stringify({
    data: { object: { id: "cs_test_123", object: "checkout.session", payment_status: "paid" } },
    id: "evt_test_123",
    object: "event",
    type: "checkout.session.completed",
  });

  return {
    rawBody,
    signature: stripe.webhooks.generateTestHeaderString({ payload: rawBody, secret: signingSecret }),
  };
}

describe("Stripe Webhook 签名验证", () => {
  it("接受由 Stripe SDK 生成签名的原始请求体", () => {
    const { rawBody, signature } = createSignedPayload();

    expect(verifyStripeWebhookEvent(rawBody, signature, {
      STRIPE_SECRET_KEY: "sk_test_signature",
      STRIPE_WEBHOOK_SECRET: signingSecret,
    })).toMatchObject({
      id: "evt_test_123",
      type: "checkout.session.completed",
    });
  });

  it("拒绝缺失、伪造或损坏的签名和载荷", () => {
    const { rawBody } = createSignedPayload();

    const env = { STRIPE_SECRET_KEY: "sk_test_signature", STRIPE_WEBHOOK_SECRET: signingSecret };

    expect(() => verifyStripeWebhookEvent(rawBody, null, env)).toThrow(StripeWebhookVerificationError);
    expect(() => verifyStripeWebhookEvent(rawBody, "t=1,v1=forged", env)).toThrow(StripeWebhookVerificationError);
    const malformedPayload = "{";
    const malformedSignature = stripe.webhooks.generateTestHeaderString({ payload: malformedPayload, secret: signingSecret });
    expect(() => verifyStripeWebhookEvent(malformedPayload, malformedSignature, env)).toThrow(StripeWebhookVerificationError);
  });
});
