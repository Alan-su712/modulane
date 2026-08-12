import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  getAdminAuthState: vi.fn(),
  findCustomerOrderByPublicReference: vi.fn(),
  notFound: vi.fn(() => { throw new Error("NEXT_NOT_FOUND"); }),
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("../../../../lib/admin/server-access", () => ({ getAdminAuthState: mocks.getAdminAuthState }));
vi.mock("../../../../components/SiteShell", () => ({ SiteShell: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("../../../../features/orders/OrderStatus", () => ({ OrderStatus: () => null }));
vi.mock("../../../../lib/orders/server-repository", () => ({
  createOrderRepository: () => ({ findCustomerOrderByPublicReference: mocks.findCustomerOrderByPublicReference }),
}));

import OrderStatusPage from "./page";

describe("客户订单状态路由", () => {
  it("按公开订单编号读取订单并渲染状态页", async () => {
    mocks.findCustomerOrderByPublicReference.mockResolvedValueOnce({
      created_at: "2026-08-12T00:00:00.000Z",
      currency: "USD",
      id: "uuid_private_123",
      items: [{ display_name: "Modulane All-Access Bundle", line_total_amount: 24900, quantity: 1 }],
      public_reference: "ord_public_1234567890",
      status: "paid",
      total_amount: 24900,
    });

    await expect(OrderStatusPage({
      params: Promise.resolve({ locale: "en", reference: "ord_public_1234567890" }),
    })).resolves.toBeTruthy();
    expect(mocks.findCustomerOrderByPublicReference).toHaveBeenCalledWith("ord_public_1234567890");
    expect(mocks.getAdminAuthState).not.toHaveBeenCalled();
  });

  it("未知公开编号进入 notFound，不暴露查询结果", async () => {
    mocks.findCustomerOrderByPublicReference.mockResolvedValueOnce(null);

    await expect(OrderStatusPage({
      params: Promise.resolve({ locale: "zh", reference: "ord_missing_123456" }),
    })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mocks.notFound).toHaveBeenCalledOnce();
  });
});
