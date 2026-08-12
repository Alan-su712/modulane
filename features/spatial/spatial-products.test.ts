import { describe, expect, it } from "vitest";

import { spatialProducts } from "./spatial-products";

describe("Spatial Studio product data", () => {
  it("保留六个产品与稳定的模块类型，不依赖三维坐标", () => {
    expect(spatialProducts).toHaveLength(6);
    expect(new Set(spatialProducts.map((product) => product.slug)).size).toBe(6);
    expect(new Set(spatialProducts.map((product) => product.moduleType)).size).toBe(6);
    expect(spatialProducts.every((product) => product.accent.startsWith("var("))).toBe(true);
    expect(spatialProducts.every((product) => !("position" in product) && !("focus" in product))).toBe(true);
  });
});
