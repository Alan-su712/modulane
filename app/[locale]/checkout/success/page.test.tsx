import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ sendOrderConfirmationIfNeeded: vi.fn() }));

vi.mock("next/navigation", () => ({ notFound: vi.fn() }));
vi.mock("../../../../components/SiteShell", () => ({ SiteShell: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("../../../../features/checkout/CheckoutStatus", () => ({ CheckoutStatus: () => null }));
vi.mock("../../../../lib/orders/server-repository", () => ({
  createOrderRepository: () => ({ findByStripeCheckoutSessionId: vi.fn(async () => ({ public_reference: "ord_public_1234567890", status: "paid" })) }),
}));
vi.mock("../../../../lib/email/confirmation-service", () => mocks);

import CheckoutSuccessPage from "./page";

describe("结算成功页", () => {
  it("只读取订单状态，不导入或调用确认邮件发送服务", async () => {
    const result = await CheckoutSuccessPage({
      params: Promise.resolve({ locale: "en" }),
      searchParams: Promise.resolve({ session_id: "cs_test_123" }),
    });

    expect(result).toBeTruthy();
    expect(mocks.sendOrderConfirmationIfNeeded).not.toHaveBeenCalled();
  });
});
