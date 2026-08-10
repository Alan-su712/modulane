import { describe, expect, it } from "vitest";

import { switchLocalePath } from "./routes";

describe("语言 URL", () => {
  it("切换语言时保留商品详情的位置", () => {
    expect(switchLocalePath("/en/products/metric-dashboard", "zh")).toBe("/zh/products/metric-dashboard");
  });
});
