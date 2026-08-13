import type { ProductSlug } from "../../lib/catalog/types";

export type ShowcaseSlug = Exclude<ProductSlug, "all-access-bundle">;

export type CatalogScene = "website" | "cockpit" | "prompt-result" | "request-response" | "settlement" | "operations";
export type DetailArchitecture = "launch-story" | "analytics-workflow" | "ai-workflow" | "developer-workflow" | "fintech-workflow" | "admin-workflow";

export const showcaseIdentities = {
  "saas-launch-kit": { catalogScene: "website", detailArchitecture: "launch-story" },
  "metric-dashboard": { catalogScene: "cockpit", detailArchitecture: "analytics-workflow" },
  "ai-startup-kit": { catalogScene: "prompt-result", detailArchitecture: "ai-workflow" },
  "developer-tool-kit": { catalogScene: "request-response", detailArchitecture: "developer-workflow" },
  "fintech-launch": { catalogScene: "settlement", detailArchitecture: "fintech-workflow" },
  "admin-workspace": { catalogScene: "operations", detailArchitecture: "admin-workflow" },
} as const satisfies Record<ShowcaseSlug, { catalogScene: CatalogScene; detailArchitecture: DetailArchitecture }>;