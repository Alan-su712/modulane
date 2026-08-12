import { describe, expect, it } from "vitest";

import { getProduct, products } from "./products";

describe("商品目录", () => {
  it("保留计划通的内部标识，只更改中文展示名称", () => {
    expect(products).toHaveLength(7);
    expect(products.filter((product) => product.kind === "single")).toHaveLength(6);
    expect(getProduct("all-access-bundle")).toMatchObject({
      slug: "all-access-bundle",
      price: 249,
      name: { en: "Modulane All-Access Bundle", zh: "计划通" },
    });
  });

  it("使用唯一 slug 和美元定价", () => {
    expect(new Set(products.map((product) => product.slug)).size).toBe(7);
    expect(products.every((product) => product.currency === "USD")).toBe(true);
  });
});
