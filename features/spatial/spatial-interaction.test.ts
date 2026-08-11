import { describe, expect, it } from "vitest";

import { isSpatialClick } from "./spatial-interaction";

describe("空间模块指针判定", () => {
  it("仅把小于阈值的指针移动作为点击", () => {
    expect(isSpatialClick({ x: 40, y: 80 }, { x: 46, y: 84 })).toBe(true);
    expect(isSpatialClick({ x: 40, y: 80 }, { x: 50, y: 80 })).toBe(false);
  });
});
