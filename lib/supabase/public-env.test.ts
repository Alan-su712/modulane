import { describe, expect, it } from "vitest";

import { readPublicSupabaseEnv } from "./public-env";

describe("Supabase 浏览器公开环境变量", () => {
  it("缺少公开 URL 时拒绝创建 Auth 客户端配置", () => {
    expect(() => readPublicSupabaseEnv({ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example" })).toThrow("NEXT_PUBLIC_SUPABASE_URL");
  });

  it("缺少 publishable key 时拒绝配置", () => {
    expect(() => readPublicSupabaseEnv({ NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co" })).toThrow("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  });

  it("不会把服务端 Secret Key 当作浏览器凭据", () => {
    expect(() => readPublicSupabaseEnv({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_SECRET_KEY: "sb_secret_should_not_be_used",
    })).toThrow("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  });

  it("读取完整的公开配置", () => {
    expect(readPublicSupabaseEnv({
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    })).toEqual({
      publishableKey: "sb_publishable_example",
      url: "https://example.supabase.co",
    });
  });
});
