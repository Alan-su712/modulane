import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createServerAuthClient: vi.fn(),
  forbidden: vi.fn(() => { throw new Error("FORBIDDEN"); }),
  redirect: vi.fn((path: string) => { throw new Error(`REDIRECT:${path}`); }),
}));

vi.mock("../supabase/server-auth", () => ({ createServerAuthClient: mocks.createServerAuthClient }));
vi.mock("next/navigation", () => ({ forbidden: mocks.forbidden, redirect: mocks.redirect }));
vi.mock("server-only", () => ({}));

import { getAdminAuthState, requireAdmin } from "./server-access";

const adminUserId = "11111111-1111-4111-8111-111111111111";
const publicEnv = {
  ADMIN_USER_ID: adminUserId,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
};

function setClaims(claims: Record<string, unknown> | null, error: Error | null = null) {
  mocks.createServerAuthClient.mockResolvedValue({ auth: { getClaims: vi.fn().mockResolvedValue({ data: claims ? { claims } : null, error }) } });
}

describe("服务端 Admin 访问判定", () => {
  beforeEach(() => {
    mocks.createServerAuthClient.mockReset();
    mocks.forbidden.mockClear();
    mocks.redirect.mockClear();
  });

  it("使用 getClaims 的 sub 放行管理员", async () => {
    setClaims({ sub: adminUserId });

    await expect(getAdminAuthState(publicEnv)).resolves.toEqual({ kind: "authorized", userId: adminUserId });
  });

  it("无 claims、过期或无效 claims 都视为未认证", async () => {
    setClaims(null, new Error("expired"));
    await expect(getAdminAuthState(publicEnv)).resolves.toEqual({ kind: "unauthenticated" });

    setClaims(null);
    await expect(getAdminAuthState(publicEnv)).resolves.toEqual({ kind: "unauthenticated" });
  });

  it("已认证但不是管理员时拒绝", async () => {
    setClaims({ sub: "22222222-2222-4222-8222-222222222222" });

    await expect(getAdminAuthState(publicEnv)).resolves.toEqual({ kind: "forbidden", userId: "22222222-2222-4222-8222-222222222222" });
  });

  it("公开 Supabase 配置缺失时拒绝而不是默认放行", async () => {
    await expect(getAdminAuthState({ ADMIN_USER_ID: adminUserId })).resolves.toEqual({ kind: "missing_supabase_config" });
    expect(mocks.createServerAuthClient).not.toHaveBeenCalled();
  });

  it("ADMIN_USER_ID 缺失时即使没有 session 也不显示登录入口", async () => {
    await expect(getAdminAuthState({
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    })).resolves.toEqual({ kind: "missing_admin_config" });
    expect(mocks.createServerAuthClient).not.toHaveBeenCalled();
  });

  it("页面访问把未认证用户送到当前语言的登录页", async () => {
    setClaims(null);

    await expect(requireAdmin("zh", publicEnv)).rejects.toThrow("REDIRECT:/zh/admin/login");
    expect(mocks.redirect).toHaveBeenCalledWith("/zh/admin/login");
  });

  it("页面访问对非管理员使用 403", async () => {
    setClaims({ sub: "22222222-2222-4222-8222-222222222222" });

    await expect(requireAdmin("en", publicEnv)).rejects.toThrow("FORBIDDEN");
    expect(mocks.forbidden).toHaveBeenCalledOnce();
  });
});
