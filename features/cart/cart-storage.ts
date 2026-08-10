import { products } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";

const storageVersion = 1;

type StoredCart = {
  version: number;
  items: unknown;
};

function isProductSlug(value: unknown): value is ProductSlug {
  return typeof value === "string" && products.some((product) => product.slug === value);
}

export function parseStoredCart(value: string | null): ProductSlug[] {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value) as StoredCart;

    if (parsed.version !== storageVersion || !Array.isArray(parsed.items)) return [];

    const items = parsed.items.filter(isProductSlug);
    const hasBundle = items.includes("all-access-bundle");

    return hasBundle ? ["all-access-bundle"] : [...new Set(items)];
  } catch {
    return [];
  }
}

export function serialiseCart(items: ProductSlug[]): string {
  return JSON.stringify({ version: storageVersion, items });
}
