import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ findByStripeCheckoutSessionId: vi.fn() }));

vi.mock("../../../../lib/orders/server-repository", () => ({
  createOrderRepository: () => ({ findByStripeCheckoutSessionId: mocks.findByStripeCheckoutSessionId }),
}));

import { GET } from "./route";

describe("Checkout 状态只读路由", () => {
  beforeEach(() => {
    mocks.findByStripeCheckoutSessionId.mockReset();
  });

  it("仅按 Session ID 返回已付款订单的有限状态", async () => {
    mocks.findByStripeCheckoutSessionId.mockResolvedValueOnce({ public_reference: "ord_public_1234567890", status: "paid" });

    const response = await GET(new Request("https://modulane.test/api/checkout/status?session_id=cs_test_paid"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ public_reference: "ord_public_1234567890", status: "paid" });
    expect(mocks.findByStripeCheckoutSessionId).toHaveBeenCalledWith("cs_test_paid");
  });

  it("找不到订单时不暴露订单数据", async () => {
    mocks.findByStripeCheckoutSessionId.mockResolvedValueOnce(null);

    const response = await GET(new Request("https://modulane.test/api/checkout/status?session_id=cs_test_missing"));

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ status: "not_found" });
  });
});
