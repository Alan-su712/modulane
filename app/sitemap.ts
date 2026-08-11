import type { MetadataRoute } from "next";

import { products } from "../lib/catalog/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://modulane.example";
  const locales = ["en", "zh"];
  const paths = ["", "/products", "/products/templates", "/products/ui-kits", "/products/all-access", "/preview-lab", "/spatial-showcase", "/license", "/demo-admin"];
  const alternate = (path: string) => ({ languages: { en: `${baseUrl}/en${path}`, zh: `${baseUrl}/zh${path}` } });

  return locales.flatMap((locale) => [
    ...paths.map((path) => ({ url: `${baseUrl}/${locale}${path}`, alternates: alternate(path) })),
    ...products.map((product) => ({ url: `${baseUrl}/${locale}/products/${product.slug}`, alternates: alternate(`/products/${product.slug}`) })),
  ]);
}
