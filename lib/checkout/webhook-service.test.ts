import type Stripe from "stripe";
import { describe, expect, it, vi } from "vitest";

import { processVerifiedStripeEvent, type StripeWebhookOrder } from "./webhook-service";

const baseOrder: StripeWebhookOrder = {
  currency: "USD",
  customerEmail: "buyer@example.test",
  id: "order_123",
  publicReference: "ord_123",
  status: "checkout_created",
  stripeCheckoutSessionId: "cs_test_123",
  totalAmount: 24900,
};

function createEvent(type = "checkout.session.completed", overrides: Record<string, unknown> = {}) {
  return {
    data: {
      object: {
        amount_total: 24900,
        currency: "usd",
        customer_details: { email: "buyer@example.test" },
        id: "cs_test_123",
        metadata: { order_id: "order_123", public_order_reference: "ord_123" },
        object: "checkout.session",
        payment_status: "paid",
        ...overrides,
      },
    },
    id: "evt_test_123",
    object: "event",
    type,
  } as unknown as Stripe.Event;
}

function createRepository(order: StripeWebhookOrder | null = baseOrder) {
  return {
    findById: vi.fn(async () => order),
    transitionFromCheckout: vi.fn(async (): Promise<"updated" | "unchanged"> => "updated"),
  };
}

describe("已验证 Stripe 付款事件", () => {
  it("忽略无关事件且不查询订单", async () => {
    const repository = createRepository();

    await expect(processVerifiedStripeEvent(createEvent("charge.refunded"), repository)).resolves.toEqual({ outcome: "ignored" });
    expect(repository.findById).not.toHaveBeenCalled();
  });

  it("只把已付款的完成事件从 checkout_created 推进为 paid", async () => {
    const repository = createRepository();

    await expect(processVerifiedStripeEvent(createEvent(), repository)).resolves.toEqual({ outcome: "updated", confirmationOrderId: "order_123" });
    expect(repository.transitionFromCheckout).toHaveBeenCalledWith("order_123", "paid");
  });

  it("不会因 unpaid 完成事件写入 paid", async () => {
    const repository = createRepository();

    await expect(processVerifiedStripeEvent(createEvent("checkout.session.completed", { payment_status: "unpaid" }), repository)).resolves.toEqual({ outcome: "not_paid" });
    expect(repository.transitionFromCheckout).not.toHaveBeenCalled();
  });

  it("拒绝金额、币种、订单、metadata 或邮箱不一致的会话", async () => {
    const repository = createRepository();

    await expect(processVerifiedStripeEvent(createEvent("checkout.session.completed", { amount_total: 1 }), repository)).resolves.toEqual({ outcome: "rejected" });
    await expect(processVerifiedStripeEvent(createEvent("checkout.session.completed", { currency: "eur" }), repository)).resolves.toEqual({ outcome: "rejected" });
    await expect(processVerifiedStripeEvent(createEvent("checkout.session.completed", { id: "cs_test_other" }), repository)).resolves.toEqual({ outcome: "rejected" });
    await expect(processVerifiedStripeEvent(createEvent("checkout.session.completed", { metadata: { order_id: "order_123", public_order_reference: "wrong" } }), repository)).resolves.toEqual({ outcome: "rejected" });
    await expect(processVerifiedStripeEvent(createEvent("checkout.session.completed", { customer_details: { email: "other@example.test" } }), repository)).resolves.toEqual({ outcome: "rejected" });
    await expect(processVerifiedStripeEvent(createEvent(), createRepository(null))).resolves.toEqual({ outcome: "rejected" });
    expect(repository.transitionFromCheckout).not.toHaveBeenCalled();
  });

  it("保持重复事件、已付款和已交付订单稳定，绝不回退状态", async () => {
    const duplicateRepository = createRepository();
    duplicateRepository.transitionFromCheckout.mockResolvedValueOnce("unchanged");

    await expect(processVerifiedStripeEvent(createEvent(), duplicateRepository)).resolves.toEqual({ outcome: "already_processed", confirmationOrderId: "order_123" });
    await expect(processVerifiedStripeEvent(createEvent(), createRepository({ ...baseOrder, status: "paid" }))).resolves.toEqual({ outcome: "already_processed", confirmationOrderId: "order_123" });
    await expect(processVerifiedStripeEvent(createEvent(), createRepository({ ...baseOrder, status: "delivered" }))).resolves.toEqual({ outcome: "already_processed", confirmationOrderId: "order_123" });
  });

  it("安全处理异步支付成功与失败事件", async () => {
    const succeededRepository = createRepository();
    const failedRepository = createRepository();

    await expect(processVerifiedStripeEvent(createEvent("checkout.session.async_payment_succeeded"), succeededRepository)).resolves.toEqual({ confirmationOrderId: "order_123", outcome: "updated" });
    await expect(processVerifiedStripeEvent(createEvent("checkout.session.async_payment_failed", { payment_status: "unpaid" }), failedRepository)).resolves.toEqual({ outcome: "updated" });
    expect(succeededRepository.transitionFromCheckout).toHaveBeenCalledWith("order_123", "paid");
    expect(failedRepository.transitionFromCheckout).toHaveBeenCalledWith("order_123", "failed");
  });
});
