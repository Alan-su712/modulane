import { describe, expect, it } from "vitest";

import { readStripeEnv } from "./server-env";

describe("Stripe 服务端环境变量", () => {
  it("缺少 Secret Key 时抛出明确错误", () => {
    expect(() => readStripeEnv({})).toThrow("STRIPE_SECRET_KEY");
  });

  it("拒绝非 Stripe Secret Key", () => {
    expect(() => readStripeEnv({ STRIPE_SECRET_KEY: "not-a-stripe-key" })).toThrow("sk_test_");
  });

  it("接受 Sandbox Secret Key", () => {
    expect(readStripeEnv({ STRIPE_SECRET_KEY: "sk_test_example" })).toEqual({ secretKey: "sk_test_example" });
  });
});
