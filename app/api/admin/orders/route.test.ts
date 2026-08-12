import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createOrderRepository: vi.fn(),
  getAdminAuthState: vi.fn(),
}));

vi.mock("../../../../lib/admin/server-access", () => ({ getAdminAuthState: mocks.getAdminAuthState }));
vi.mock("../../../../lib/orders/server-repository", () => ({ createOrderRepository: mocks.createOrderRepository }));
vi.mock("server-only", () => ({}));

import { GET } from "./route";

describe("Admin 订单数据接口", () => {
  beforeEach(() => {
    mocks.createOrderRepository.mockReset();
    mocks.getAdminAuthState.mockReset();
  });

  it("无认证返回 401 且不触碰仓储", async () => {
    mocks.getAdminAuthState.mockResolvedValueOnce({ kind: "unauthenticated" });
    const findAllForAdmin = vi.fn();
    mocks.createOrderRepository.mockReturnValueOnce({ findAllForAdmin });

    const response = await GET();
    expect(response.status).toBe(401);
    expect(findAllForAdmin).not.toHaveBeenCalled();
  });

  it("非管理员返回 403", async () => {
    mocks.getAdminAuthState.mockResolvedValueOnce({ kind: "forbidden", userId: "22222222-2222-4222-8222-222222222222" });

    const response = await GET();
    expect(response.status).toBe(403);
  });

  it("管理员才能读取脱敏订单 DTO", async () => {
    mocks.getAdminAuthState.mockResolvedValueOnce({ kind: "authorized", userId: "11111111-1111-4111-8111-111111111111" });
    mocks.createOrderRepository.mockReturnValueOnce({ findAllForAdmin: vi.fn().mockResolvedValueOnce([{
      created_at: "2026-08-12T00:00:00.000Z",
      currency: "USD",
      customer_email: "buyer@example.test",
      id: "uuid_private_123",
      items: [{ display_name: "Modulane All-Access Bundle", line_total_amount: 24900, quantity: 1 }],
      public_reference: "ord_public_1234567890",
      status: "paid",
      total_amount: 24900,
    }]) });

    const response = await GET();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual([{ publicReference: "ord_public_1234567890", customer: "b***@example.test", status: "paid", currency: "USD", totalAmount: 24900, createdAt: "2026-08-12T00:00:00.000Z", items: [{ displayName: "Modulane All-Access Bundle", quantity: 1, amount: 24900 }] }]);
    expect(JSON.stringify(body)).not.toContain("uuid_private_123");
  });

  it("Admin 配置缺失返回 503", async () => {
    mocks.getAdminAuthState.mockResolvedValueOnce({ kind: "missing_admin_config" });

    const response = await GET();
    expect(response.status).toBe(503);
  });
});
