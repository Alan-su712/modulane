import { describe, expect, it } from "vitest";

import { getProduct, products } from "./products";

describe("商品目录", () => {
  it("包含六个单品和一个全套组合", () => {
    expect(products).toHaveLength(7);
    expect(products.filter((product) => product.kind === "single")).toHaveLength(6);
    expect(getProduct("all-access-bundle")?.price).toBe(249);
  });

  it("使用唯一 slug 和美元定价", () => {
    expect(new Set(products.map((product) => product.slug)).size).toBe(7);
    expect(products.every((product) => product.currency === "USD")).toBe(true);
  });
});
