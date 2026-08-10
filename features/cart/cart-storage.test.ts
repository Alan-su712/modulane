import { describe, expect, it } from "vitest";

import { parseStoredCart, serialiseCart } from "./cart-storage";

describe("购物车持久化", () => {
  it("读取当前版本的合法商品 ID", () => {
    expect(parseStoredCart('{"version":1,"items":["metric-dashboard"]}')).toEqual(["metric-dashboard"]);
  });

  it("忽略损坏、过期或未知的持久化数据", () => {
    expect(parseStoredCart("not-json")).toEqual([]);
    expect(parseStoredCart('{"version":0,"items":["metric-dashboard"]}')).toEqual([]);
    expect(parseStoredCart('{"version":1,"items":["unknown"]}')).toEqual([]);
  });

  it("写出包含版本号的数据", () => {
    expect(serialiseCart(["admin-workspace"])).toBe('{"version":1,"items":["admin-workspace"]}');
  });
});
