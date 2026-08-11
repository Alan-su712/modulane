import { describe, expect, it } from "vitest";

import { readServerSupabaseEnv } from "./server-env";

describe("服务端 Supabase 环境变量", () => {
  it("缺少服务端密钥时抛出明确配置错误", () => {
    expect(() => readServerSupabaseEnv({ SUPABASE_URL: "https://example.supabase.co" })).toThrow("SUPABASE_SECRET_KEY");
  });

  it("只接受 URL 与服务端密钥的完整配置", () => {
    expect(readServerSupabaseEnv({
      SUPABASE_SECRET_KEY: "sb_secret_example",
      SUPABASE_URL: "https://example.supabase.co",
    })).toEqual({
      secretKey: "sb_secret_example",
      url: "https://example.supabase.co",
    });
  });

  it("拒绝非新式 Secret Key 的服务端配置", () => {
    expect(() => readServerSupabaseEnv({
      SUPABASE_SECRET_KEY: "legacy-service-role-key",
      SUPABASE_URL: "https://example.supabase.co",
    })).toThrow("sb_secret_");
  });
});
