import type { MetadataRoute } from "next";

import { products } from "../lib/catalog/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://modulane.example";
  const locales = ["en", "zh"];

  return locales.flatMap((locale) => [
    { url: `${baseUrl}/${locale}`, alternates: { languages: { en: `${baseUrl}/en`, zh: `${baseUrl}/zh` } } },
    { url: `${baseUrl}/${locale}/products` },
    { url: `${baseUrl}/${locale}/products/templates` },
    { url: `${baseUrl}/${locale}/products/ui-kits` },
    { url: `${baseUrl}/${locale}/products/all-access` },
    { url: `${baseUrl}/${locale}/preview-lab` },
    { url: `${baseUrl}/${locale}/license` },
    { url: `${baseUrl}/${locale}/demo-admin` },
    ...products.map((product) => ({ url: `${baseUrl}/${locale}/products/${product.slug}` })),
  ]);
}
