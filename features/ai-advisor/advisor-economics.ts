import { getProduct } from "../../lib/catalog/products";
import type { Product } from "../../lib/catalog/types";
import type { AdvisorResult } from "../../lib/ai/product-advisor-contract";

export type AdvisorEconomics = {
  products: Product[];
  recommendedTotal: number;
  bundleTotal: number;
  delta: number;
};

export type BundlePriceComparison =
  | { kind: "savings"; amount: number }
  | { kind: "more"; amount: number }
  | { kind: "same"; amount: 0 };

export function getAdvisorProducts(result: AdvisorResult): Product[] {
  return result.recommendedProducts.flatMap(({ slug }) => {
    const product = getProduct(slug);
    return product?.kind === "single" ? [product] : [];
  });
}

export function calculateAdvisorEconomics(result: AdvisorResult): AdvisorEconomics {
  const products = getAdvisorProducts(result);
  if (products.length !== result.recommendedProducts.length) throw new Error("Invalid advisor product recommendation");

  const bundle = getProduct("all-access-bundle");
  if (!bundle) throw new Error("All-Access Bundle is missing from the catalog");

  const recommendedTotal = products.reduce((total, product) => total + product.price, 0);
  return {
    products,
    recommendedTotal,
    bundleTotal: bundle.price,
    delta: recommendedTotal - bundle.price,
  };
}

export function compareBundlePrice(selectedTotal: number, bundleTotal: number): BundlePriceComparison {
  const delta = selectedTotal - bundleTotal;
  if (delta > 0) return { kind: "savings", amount: delta };
  if (delta < 0) return { kind: "more", amount: Math.abs(delta) };
  return { kind: "same", amount: 0 };
}
