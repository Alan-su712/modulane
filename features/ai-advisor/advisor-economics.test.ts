import { describe, expect, it } from "vitest";

import type { AdvisorResult } from "../../lib/ai/product-advisor-contract";
import { calculateAdvisorEconomics, compareBundlePrice } from "./advisor-economics";

const result: AdvisorResult = {
  projectSummary: "A product analytics setup.",
  recommendedProducts: [
    { slug: "metric-dashboard", priority: "primary", reason: "Analytics" },
    { slug: "admin-workspace", priority: "supporting", reason: "Operations" },
  ],
  bundleFit: "optional",
  bundleReason: "The individual products cover the current scope.",
  tradeoffs: [],
};

describe("AI 产品顾问目录经济", () => {
  it("根据 stable slug 从权威目录读取产品和价格", () => {
    const economics = calculateAdvisorEconomics(result);

    expect(economics.products.map((product) => product.slug)).toEqual(["metric-dashboard", "admin-workspace"]);
    expect(economics.recommendedTotal).toBe(158);
    expect(economics.bundleTotal).toBe(249);
  });

  it("产品价格不来自 AI 结果", () => {
    const economics = calculateAdvisorEconomics({
      ...result,
      recommendedProducts: [{ ...result.recommendedProducts[0], reason: "Price: $1" }],
    });

    expect(economics.recommendedTotal).toBe(79);
  });

  it.each([
    [300, 249, { kind: "savings", amount: 51 }],
    [200, 249, { kind: "more", amount: 49 }],
    [249, 249, { kind: "same", amount: 0 }],
  ] as const)("正确比较选中产品总价 %i 与 Bundle 价格 %i", (selectedTotal, bundleTotal, expected) => {
    expect(compareBundlePrice(selectedTotal, bundleTotal)).toEqual(expected);
  });
});
