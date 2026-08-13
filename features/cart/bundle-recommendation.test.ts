import { describe, expect, it } from "vitest";

import { products } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";
import { getBundleRecommendation } from "./bundle-recommendation";

const individualSlugs = products.filter((product) => product.kind === "single").map((product) => product.slug);

describe("计划通升级推荐", () => {
  it("五个单品不显示推荐", () => {
    expect(getBundleRecommendation(individualSlugs.slice(0, 5))).toBeNull();
  });

  it("六个单品按稳定商品键返回动态金额", () => {
    expect(getBundleRecommendation(individualSlugs)).toEqual({
      individualSlugs,
      individualTotal: 414,
      bundleTotal: 249,
      savings: 165,
    });
  });

  it("已有计划通时不显示六单品推荐", () => {
    expect(getBundleRecommendation([...individualSlugs, "all-access-bundle"] as ProductSlug[])).toBeNull();
  });
});
