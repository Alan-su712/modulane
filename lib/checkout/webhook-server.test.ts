import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  findById: vi.fn(),
  findConfirmationOrder: vi.fn(),
  markConfirmationEmailSent: vi.fn(),
  sendWithResend: vi.fn(),
  verifyStripeWebhookEvent: vi.fn(),
}));

vi.mock("../orders/server-repository", () => ({
  createOrderRepository: () => ({
    findById: mocks.findById,
    findConfirmationOrder: mocks.findConfirmationOrder,
    markConfirmationEmailSent: mocks.markConfirmationEmailSent,
    transitionFromCheckout: vi.fn(async () => "updated"),
  }),
}));
vi.mock("../stripe/webhook", () => ({ verifyStripeWebhookEvent: mocks.verifyStripeWebhookEvent }));
vi.mock("../email/resend", () => ({ sendWithResend: mocks.sendWithResend }));

import { processServerStripeWebhook } from "./webhook-server";

const order = {
  confirmation_email_id: null,
  confirmation_email_sent_at: null,
  created_at: "2026-08-12T00:00:00.000Z",
  currency: "USD",
  customer_email: "buyer@example.test",
  id: "order_123",
  locale: "en",
  public_reference: "ord_123",
  status: "checkout_created" as const,
  stripe_checkout_session_id: "cs_test_123",
  subtotal_amount: 24900,
  total_amount: 24900,
  updated_at: "2026-08-12T00:00:00.000Z",
};

const event = {
  data: {
    object: {
      amount_total: 24900,
      currency: "usd",
      customer_details: { email: "buyer@example.test" },
      id: "cs_test_123",
      metadata: { order_id: "order_123", public_order_reference: "ord_123" },
      object: "checkout.session",
      payment_status: "paid",
    },
  },
  id: "evt_test_123",
  object: "event",
  type: "checkout.session.completed",
} as never;

describe("服务端 Stripe Webhook 邮件接入", () => {
  beforeEach(() => {
    mocks.findById.mockReset();
    mocks.findConfirmationOrder.mockReset();
    mocks.markConfirmationEmailSent.mockReset();
    mocks.sendWithResend.mockReset();
    mocks.verifyStripeWebhookEvent.mockReset();
    mocks.verifyStripeWebhookEvent.mockReturnValue(event);
    mocks.findById.mockResolvedValue(order);
    mocks.sendWithResend.mockResolvedValue({ id: "msg_test_123" });
    mocks.findConfirmationOrder.mockResolvedValue({ ...order, status: "paid", items: [] });
    mocks.markConfirmationEmailSent.mockResolvedValue("saved");
  });

  it("已验证付款成功后才读取快照并发送确认邮件", async () => {
    await expect(processServerStripeWebhook("raw-body", "valid-signature")).resolves.toMatchObject({
      confirmationOrderId: "order_123",
      outcome: "updated",
    });
    expect(mocks.sendWithResend).toHaveBeenCalledTimes(1);
    expect(mocks.verifyStripeWebhookEvent).toHaveBeenCalledWith("raw-body", "valid-signature");
  });
});
