import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createOrderRepository: vi.fn(),
  getAdminAuthState: vi.fn(),
  notFound: vi.fn(() => { throw new Error("NOT_FOUND"); }),
  requireAdmin: vi.fn(),
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("../../../lib/admin/server-access", () => ({ getAdminAuthState: mocks.getAdminAuthState, requireAdmin: mocks.requireAdmin }));
vi.mock("../../../lib/orders/server-repository", () => ({ createOrderRepository: mocks.createOrderRepository }));
vi.mock("../../../components/SiteShell", () => ({ SiteShell: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("../../../features/demo-admin/DemoAdmin", () => ({ DemoAdmin: () => null }));

import DemoAdminPage from "./page";

describe("Demo Admin 服务端保护", () => {
  it("先要求管理员授权，再读取订单仓储", async () => {
    mocks.requireAdmin.mockResolvedValueOnce({ kind: "authorized", userId: "11111111-1111-4111-8111-111111111111" });
    const findAllForAdmin = vi.fn().mockResolvedValueOnce([]);
    mocks.createOrderRepository.mockReturnValueOnce({ findAllForAdmin });

    await expect(DemoAdminPage({ params: Promise.resolve({ locale: "en" }) })).resolves.toBeTruthy();
    expect(mocks.requireAdmin).toHaveBeenCalledWith("en");
    expect(findAllForAdmin).toHaveBeenCalledOnce();
  });

  it("授权失败时不调用订单仓储", async () => {
    mocks.requireAdmin.mockRejectedValueOnce(new Error("FORBIDDEN"));
    const findAllForAdmin = vi.fn();
    mocks.createOrderRepository.mockReturnValueOnce({ findAllForAdmin });

    await expect(DemoAdminPage({ params: Promise.resolve({ locale: "zh" }) })).rejects.toThrow("FORBIDDEN");
    expect(findAllForAdmin).not.toHaveBeenCalled();
  });
});
