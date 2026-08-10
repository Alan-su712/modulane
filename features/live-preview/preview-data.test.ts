import { describe, expect, it } from "vitest";

import { products } from "../../lib/catalog/products";
import { getPreviewDefinition } from "./preview-data";

describe("实时预览定义", () => {
  it("为每个单品保留与目录相同的产品标识和独立片段类型", () => {
    const singleProducts = products.filter((product) => product.kind === "single");
    const definitions = singleProducts.map((product) => getPreviewDefinition(product.slug));

    expect(definitions.map((definition) => definition.slug)).toEqual(singleProducts.map((product) => product.slug));
    expect(new Set(definitions.map((definition) => definition.fragment)).size).toBe(singleProducts.length);
  });
});
