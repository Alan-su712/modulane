import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ processServerStripeWebhook: vi.fn() }));

vi.mock("../../../../lib/checkout/webhook-server", () => ({ processServerStripeWebhook: mocks.processServerStripeWebhook }));
vi.mock("../../../../lib/stripe/webhook", () => ({
  StripeWebhookConfigurationError: class StripeWebhookConfigurationError extends Error {},
  StripeWebhookVerificationError: class StripeWebhookVerificationError extends Error {},
}));

import { POST } from "./route";
import { StripeWebhookVerificationError } from "../../../../lib/stripe/webhook";

describe("Stripe Webhook 路由", () => {
  beforeEach(() => {
    mocks.processServerStripeWebhook.mockReset();
  });

  it("保留原始请求体并接受已验证事件", async () => {
    mocks.processServerStripeWebhook.mockResolvedValueOnce({ outcome: "updated" });
    const rawBody = '{"data":{"object":{"paid":true}}}';

    const response = await POST(new Request("https://modulane.test/api/stripe/webhook", {
      body: rawBody,
      headers: { "stripe-signature": "t=1,v1=signature" },
      method: "POST",
    }));

    expect(response.status).toBe(200);
    expect(mocks.processServerStripeWebhook).toHaveBeenCalledWith(rawBody, "t=1,v1=signature");
  });

  it("把缺失、伪造或损坏签名的验证错误返回为 400", async () => {
    mocks.processServerStripeWebhook.mockRejectedValue(new StripeWebhookVerificationError());

    const response = await POST(new Request("https://modulane.test/api/stripe/webhook", { method: "POST" }));

    expect(response.status).toBe(400);
  });
});
