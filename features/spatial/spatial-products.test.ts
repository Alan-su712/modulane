import { describe, expect, it } from "vitest";

import { getSpatialFallback, spatialProducts } from "./spatial-products";

describe("空间产品映射", () => {
  it("为全部六个单品提供唯一的空间位置与视觉配置", () => {
    expect(spatialProducts).toHaveLength(6);
    expect(new Set(spatialProducts.map((product) => product.slug)).size).toBe(6);
    expect(new Set(spatialProducts.map((product) => product.position.join(":"))).size).toBe(6);
  });

  it("在 WebGL 不可用或设备能力较低时启用可操作的二维降级", () => {
    expect(getSpatialFallback({ webgl: false, hardwareConcurrency: 8 })).toBe(true);
    expect(getSpatialFallback({ webgl: true, hardwareConcurrency: 2 })).toBe(true);
    expect(getSpatialFallback({ webgl: true, hardwareConcurrency: 8 })).toBe(false);
  });
});
