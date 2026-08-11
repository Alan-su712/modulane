import { describe, expect, it } from "vitest";

import { getFeaturedProduct, getProductsByCategory, getSortedProducts } from "./categories";

describe("商品目录分类", () => {
  it("将模板和 UI 套件分为预期的商品集合", () => {
    expect(getProductsByCategory("templates").map((product) => product.slug)).toEqual([
      "saas-launch-kit", "ai-startup-kit", "developer-tool-kit", "fintech-launch",
    ]);
    expect(getProductsByCategory("ui-kits").map((product) => product.slug)).toEqual([
      "metric-dashboard", "admin-workspace",
    ]);
  });

  it("仅将六个单品交给目录筛选和排序", () => {
    expect(getProductsByCategory("all")).toHaveLength(6);
    expect(getProductsByCategory("all").every((product) => product.kind === "single")).toBe(true);
    expect(getSortedProducts("price-low").map((product) => product.price)).toEqual([59, 59, 69, 69, 79, 79]);
    expect(getSortedProducts("price-high").map((product) => product.slug)).not.toContain("all-access-bundle");
  });

  it("将计划通作为独立推荐商品保留在目录排序之外", () => {
    expect(getFeaturedProduct()).toMatchObject({ slug: "all-access-bundle", kind: "bundle" });
    expect(getSortedProducts("featured")).not.toContain(getFeaturedProduct());
  });
});
