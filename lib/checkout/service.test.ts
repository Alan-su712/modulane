import { describe, expect, it, vi } from "vitest";

import { startCheckout } from "./service";

const validRequest = {
  customerEmail: "buyer@example.test",
  items: [{ productKey: "all-access-bundle", quantity: 1, total: 1, unitAmount: 1 }],
  locale: "zh",
};

function createDependencies() {
  return {
    createOrder: vi.fn(async (draft) => ({ id: "order_123", ...draft })),
    createPublicReference: () => "ord_checkout_test_001",
    createStripeSession: vi.fn(async () => ({ id: "cs_test_123", url: "https://checkout.stripe.com/c/pay/cs_test_123" })),
    attachCheckoutSession: vi.fn(async () => undefined),
    updateOrderStatus: vi.fn(async (_id, _current, next) => ({ status: next })),
  };
}

describe("服务端 Checkout", () => {
  it("忽略伪造客户端金额，并按目录为计划通创建订单和 Stripe line item", async () => {
    const dependencies = createDependencies();

    const result = await startCheckout(validRequest, "https://modulane.test", dependencies);

    expect(dependencies.createOrder).toHaveBeenCalledWith(expect.objectContaining({
      currency: "USD",
      subtotalAmount: 24900,
      totalAmount: 24900,
      items: [expect.objectContaining({ displayName: "计划通", productKey: "all-access-bundle", unitAmount: 24900 })],
    }));
    expect(dependencies.createStripeSession).toHaveBeenCalledWith(expect.objectContaining({
      clientReferenceId: "ord_checkout_test_001",
      customerEmail: "buyer@example.test",
      lineItems: [{ currency: "usd", name: "计划通", quantity: 1, unitAmount: 24900 }],
      metadata: { order_id: "order_123", public_order_reference: "ord_checkout_test_001" },
      mode: "payment",
      successUrl: "https://modulane.test/zh/checkout/success?session_id={CHECKOUT_SESSION_ID}",
    }));
    expect(dependencies.attachCheckoutSession).toHaveBeenCalledWith("order_123", "cs_test_123");
    expect(dependencies.updateOrderStatus).toHaveBeenCalledWith("order_123", "pending", "checkout_created");
    expect(result.url).toBe("https://checkout.stripe.com/c/pay/cs_test_123");
  });

  it("拒绝未知商品与非法数量", async () => {
    const dependencies = createDependencies();

    await expect(startCheckout({ ...validRequest, items: [{ productKey: "not-a-product", quantity: 1 }] }, "https://modulane.test", dependencies)).rejects.toThrow("不存在商品键");
    await expect(startCheckout({ ...validRequest, items: [{ productKey: "metric-dashboard", quantity: 0 }] }, "https://modulane.test", dependencies)).rejects.toThrow("数量");
  });

  it("Stripe 创建失败时只将订单标为 failed，绝不伪造 paid", async () => {
    const dependencies = createDependencies();
    dependencies.createStripeSession.mockRejectedValueOnce(new Error("Stripe unavailable"));

    await expect(startCheckout(validRequest, "https://modulane.test", dependencies)).rejects.toThrow("无法创建 Stripe Checkout");

    expect(dependencies.updateOrderStatus).toHaveBeenCalledWith("order_123", "pending", "failed");
    expect(dependencies.updateOrderStatus).not.toHaveBeenCalledWith("order_123", expect.anything(), "paid");
  });
});
