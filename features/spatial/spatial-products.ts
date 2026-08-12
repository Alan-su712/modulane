import { products } from "../../lib/catalog/products";
import type { Product, ProductSlug } from "../../lib/catalog/types";

type SpatialSlug = Exclude<ProductSlug, "all-access-bundle">;
export type SpatialModuleType = "launch" | "metrics" | "ai" | "developer" | "fintech" | "admin";

export type SpatialProduct = Product & {
  accent: string;
  moduleType: SpatialModuleType;
  slug: SpatialSlug;
};

const spatialConfig: Record<SpatialSlug, Pick<SpatialProduct, "accent" | "moduleType">> = {
  "saas-launch-kit": { accent: "var(--data-cyan)", moduleType: "launch" },
  "metric-dashboard": { accent: "var(--signal)", moduleType: "metrics" },
  "ai-startup-kit": { accent: "var(--signal-hover)", moduleType: "ai" },
  "developer-tool-kit": { accent: "var(--structure-strong)", moduleType: "developer" },
  "fintech-launch": { accent: "var(--data-cyan)", moduleType: "fintech" },
  "admin-workspace": { accent: "var(--warning)", moduleType: "admin" },
};

export const spatialProducts: SpatialProduct[] = products
  .filter((product): product is Product & { slug: SpatialSlug } => product.kind === "single")
  .map((product) => ({ ...product, ...spatialConfig[product.slug] }));
