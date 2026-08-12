import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getAdminAuthState: vi.fn(),
  forbidden: vi.fn(() => { throw new Error("FORBIDDEN"); }),
  notFound: vi.fn(() => { throw new Error("NOT_FOUND"); }),
  redirect: vi.fn((path: string) => { throw new Error(`REDIRECT:${path}`); }),
}));

vi.mock("next/navigation", () => ({ forbidden: mocks.forbidden, notFound: mocks.notFound, redirect: mocks.redirect }));
vi.mock("../../../../lib/admin/server-access", () => ({ getAdminAuthState: mocks.getAdminAuthState }));
vi.mock("../../../../components/SiteShell", () => ({ SiteShell: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("../../../../features/admin/AdminLoginForm", () => ({ AdminLoginForm: () => null }));

import AdminLoginPage from "./page";

describe("Admin 登录路由", () => {
  it("未认证时渲染登录表单", async () => {
    mocks.getAdminAuthState.mockResolvedValueOnce({ kind: "unauthenticated" });

    await expect(AdminLoginPage({ params: Promise.resolve({ locale: "en" }) })).resolves.toBeTruthy();
  });

  it("已认证管理员直接进入 Demo Admin", async () => {
    mocks.getAdminAuthState.mockResolvedValueOnce({ kind: "authorized", userId: "11111111-1111-4111-8111-111111111111" });

    await expect(AdminLoginPage({ params: Promise.resolve({ locale: "zh" }) })).rejects.toThrow("REDIRECT:/zh/demo-admin");
  });

  it("非管理员和缺少配置都返回 403", async () => {
    mocks.getAdminAuthState.mockResolvedValueOnce({ kind: "forbidden", userId: "22222222-2222-4222-8222-222222222222" });
    await expect(AdminLoginPage({ params: Promise.resolve({ locale: "en" }) })).rejects.toThrow("FORBIDDEN");

    mocks.getAdminAuthState.mockResolvedValueOnce({ kind: "missing_admin_config" });
    await expect(AdminLoginPage({ params: Promise.resolve({ locale: "en" }) })).rejects.toThrow("FORBIDDEN");
  });
});
