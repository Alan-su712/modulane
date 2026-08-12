import { describe, expect, it } from "vitest";

import { readResendEnv } from "./resend-env";

describe("Resend 服务端环境配置", () => {
  it("缺少 API Key 时明确失败", () => {
    expect(() => readResendEnv({ NODE_ENV: "development" })).toThrow("RESEND_API_KEY");
  });

  it("开发环境没有发件人时使用明确的测试发件人", () => {
    expect(readResendEnv({ NODE_ENV: "development", RESEND_API_KEY: "re_test_placeholder" })).toEqual({
      apiKey: "re_test_placeholder",
      from: "Modulane <onboarding@resend.dev>",
    });
  });

  it("生产环境缺少显式发件人时失败", () => {
    expect(() => readResendEnv({ NODE_ENV: "production", RESEND_API_KEY: "re_test_placeholder" })).toThrow("RESEND_FROM_EMAIL");
  });

  it("生产环境拒绝使用开发测试发件人", () => {
    expect(() => readResendEnv({
      NODE_ENV: "production",
      RESEND_API_KEY: "re_test_placeholder",
      RESEND_FROM_EMAIL: "Modulane <onboarding@resend.dev>",
    })).toThrow("已验证");
  });
});
