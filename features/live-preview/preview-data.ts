import type { ProductSlug } from "../../lib/catalog/types";

export type PreviewFragment =
  | "launch"
  | "metrics"
  | "ai-workflow"
  | "developer"
  | "fintech"
  | "admin"
  | "collection";

export type PreviewDefinition = {
  slug: ProductSlug;
  fragment: PreviewFragment;
};

const previewDefinitions: Record<ProductSlug, PreviewDefinition> = {
  "saas-launch-kit": { slug: "saas-launch-kit", fragment: "launch" },
  "metric-dashboard": { slug: "metric-dashboard", fragment: "metrics" },
  "ai-startup-kit": { slug: "ai-startup-kit", fragment: "ai-workflow" },
  "developer-tool-kit": { slug: "developer-tool-kit", fragment: "developer" },
  "fintech-launch": { slug: "fintech-launch", fragment: "fintech" },
  "admin-workspace": { slug: "admin-workspace", fragment: "admin" },
  "all-access-bundle": { slug: "all-access-bundle", fragment: "collection" },
};

export function getPreviewDefinition(slug: ProductSlug): PreviewDefinition {
  return previewDefinitions[slug];
}
