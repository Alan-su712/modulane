import { products } from "./products";
import type { Product } from "./types";

export type CatalogCategory = "all" | "templates" | "ui-kits";
export type CatalogSort = "featured" | "price-low" | "price-high";

const templateSlugs = new Set(["saas-launch-kit", "ai-startup-kit", "developer-tool-kit", "fintech-launch"]);

export function getFeaturedProduct(): Product {
  return products.find((product) => product.kind === "bundle")!;
}

export function getProductsByCategory(category: CatalogCategory): Product[] {
  if (category === "templates") return products.filter((product) => templateSlugs.has(product.slug));
  if (category === "ui-kits") return products.filter((product) => product.slug === "metric-dashboard" || product.slug === "admin-workspace");
  return products.filter((product) => product.kind === "single");
}

export function getSortedProducts(sort: CatalogSort, category: CatalogCategory = "all"): Product[] {
  const selected = getProductsByCategory(category);
  if (sort === "featured") return selected;
  return [...selected].sort((first, second) => sort === "price-low" ? first.price - second.price : second.price - first.price);
}
