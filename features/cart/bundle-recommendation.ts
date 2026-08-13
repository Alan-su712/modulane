import { getProduct, products } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";

export const bundleSlug: ProductSlug = "all-access-bundle";

export type BundleRecommendation = {
  individualSlugs: ProductSlug[];
  individualTotal: number;
  bundleTotal: number;
  savings: number;
};

export function getBundleRecommendation(items: readonly ProductSlug[]): BundleRecommendation | null {
  const itemSet = new Set(items);
  if (itemSet.has(bundleSlug)) return null;

  const individualProducts = products.filter((product) => product.kind === "single");
  if (!individualProducts.every((product) => itemSet.has(product.slug))) return null;

  const bundle = getProduct(bundleSlug);
  if (!bundle) return null;

  const individualTotal = individualProducts.reduce((sum, product) => sum + product.price, 0);
  return {
    individualSlugs: individualProducts.map((product) => product.slug),
    individualTotal,
    bundleTotal: bundle.price,
    savings: individualTotal - bundle.price,
  };
}
