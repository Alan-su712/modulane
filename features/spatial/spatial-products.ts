import { products } from "../../lib/catalog/products";
import type { Product, ProductSlug } from "../../lib/catalog/types";

export type SpatialProduct = Product & {
  accent: string;
  position: [number, number, number];
  slug: Exclude<ProductSlug, "all-access-bundle">;
};

const spatialConfig: Record<Exclude<ProductSlug, "all-access-bundle">, Pick<SpatialProduct, "accent" | "position">> = {
  "saas-launch-kit": { accent: "#cad9c9", position: [-3.1, 1.7, -0.3] },
  "metric-dashboard": { accent: "#277b4d", position: [0, 1.9, 0] },
  "ai-startup-kit": { accent: "#a8cbd2", position: [3.1, 1.7, -0.3] },
  "developer-tool-kit": { accent: "#58685d", position: [-3.1, -1.5, -0.6] },
  "fintech-launch": { accent: "#8bc6d0", position: [0, -1.7, 0.1] },
  "admin-workspace": { accent: "#d4cda8", position: [3.1, -1.5, -0.6] },
};

export const spatialProducts: SpatialProduct[] = products
  .filter((product): product is Product & { slug: Exclude<ProductSlug, "all-access-bundle"> } => product.kind === "single")
  .map((product) => ({ ...product, ...spatialConfig[product.slug] }));

export function getSpatialFallback({ webgl, hardwareConcurrency }: { webgl: boolean; hardwareConcurrency: number }) {
  return !webgl || hardwareConcurrency <= 2;
}
