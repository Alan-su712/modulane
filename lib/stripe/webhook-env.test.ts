import { describe, expect, it } from "vitest";

import { readStripeWebhookEnv } from "./webhook-env";

describe("Stripe Webhook 服务器端环境变量", () => {
  it("缺少 Webhook Secret 时抛出明确错误", () => {
    expect(() => readStripeWebhookEnv({})).toThrow("STRIPE_WEBHOOK_SECRET");
  });

  it("拒绝非 whsec_ 开头的 Webhook Secret", () => {
    expect(() => readStripeWebhookEnv({ STRIPE_WEBHOOK_SECRET: "not-a-webhook-secret" })).toThrow("whsec_");
  });

  it("接受 Webhook Secret", () => {
    expect(readStripeWebhookEnv({ STRIPE_WEBHOOK_SECRET: "whsec_example" })).toEqual({ webhookSecret: "whsec_example" });
  });
});
