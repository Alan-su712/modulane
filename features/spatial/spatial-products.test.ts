import { describe, expect, it } from "vitest";

import { getSpatialFallback, spatialProducts } from "./spatial-products";

describe("Kinetic Modular Gallery 空间配置", () => {
  it("为六个单品提供唯一模块、弧形位置和确定性焦点预设", () => {
    expect(spatialProducts).toHaveLength(6);
    expect(new Set(spatialProducts.map((product) => product.slug)).size).toBe(6);
    expect(new Set(spatialProducts.map((product) => product.moduleType)).size).toBe(6);
    expect(new Set(spatialProducts.map((product) => product.position.join(":"))).size).toBe(6);
    expect(new Set(spatialProducts.map((product) => product.focus.position.join(":"))).size).toBe(6);
    expect(spatialProducts.every((product) => product.focus.target.join(":") === product.position.join(":"))).toBe(true);
    expect(spatialProducts.every((product) => Math.hypot(
      product.focus.position[0] - product.focus.target[0],
      product.focus.position[1] - product.focus.target[1],
      product.focus.position[2] - product.focus.target[2],
    ) >= 6.2)).toBe(true);

    const outerDepth = spatialProducts[0].position[2];
    const centreDepth = spatialProducts[2].position[2];
    expect(centreDepth).toBeGreaterThan(outerDepth);
  });

  it("在 WebGL 不可用、低性能或移动视口时启用可操作的二维降级", () => {
    expect(getSpatialFallback({ webgl: false, hardwareConcurrency: 8, viewportWidth: 1440 })).toBe(true);
    expect(getSpatialFallback({ webgl: true, hardwareConcurrency: 2, viewportWidth: 1440 })).toBe(true);
    expect(getSpatialFallback({ webgl: true, hardwareConcurrency: 8, viewportWidth: 390 })).toBe(true);
    expect(getSpatialFallback({ webgl: true, hardwareConcurrency: 8, viewportWidth: 1440 })).toBe(false);
  });
});
