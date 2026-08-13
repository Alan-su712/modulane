import type { Locale } from "../i18n/locales";

export const advisorProjectTypes = [
  "saas-product",
  "marketing-site",
  "ai-product",
  "internal-tool",
  "fintech-product",
  "developer-tool",
  "other",
] as const;

export const advisorPriorities = [
  "launch-faster",
  "analytics",
  "ai-workflow",
  "developer-experience",
  "payments",
  "operations",
] as const;

export const advisorProductSlugs = [
  "saas-launch-kit",
  "metric-dashboard",
  "ai-startup-kit",
  "developer-tool-kit",
  "fintech-launch",
  "admin-workspace",
] as const;

export type AdvisorProjectType = (typeof advisorProjectTypes)[number];
export type AdvisorPriority = (typeof advisorPriorities)[number];
export type AdvisorProductSlug = (typeof advisorProductSlugs)[number];
export type AdvisorRecommendationPriority = "primary" | "supporting";
export type AdvisorBundleFit = "recommended" | "optional" | "not_needed";

export type AdvisorRequest = {
  locale: Locale;
  projectBrief: string;
  projectType?: AdvisorProjectType;
  priorities: AdvisorPriority[];
};

export type AdvisorRecommendation = {
  slug: AdvisorProductSlug;
  priority: AdvisorRecommendationPriority;
  reason: string;
};

export type AdvisorResult = {
  projectSummary: string;
  recommendedProducts: AdvisorRecommendation[];
  bundleFit: AdvisorBundleFit;
  bundleReason: string;
  tradeoffs: string[];
};

export type AdvisorRequestParseResult =
  | { ok: true; value: AdvisorRequest }
  | { ok: false; fieldErrors: Record<string, string> };

export const advisorResultJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["projectSummary", "recommendedProducts", "bundleFit", "bundleReason", "tradeoffs"],
  properties: {
    projectSummary: { type: "string", minLength: 1, maxLength: 600 },
    recommendedProducts: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["slug", "priority", "reason"],
        properties: {
          slug: { type: "string", enum: advisorProductSlugs },
          priority: { type: "string", enum: ["primary", "supporting"] },
          reason: { type: "string", minLength: 1, maxLength: 500 },
        },
      },
    },
    bundleFit: { type: "string", enum: ["recommended", "optional", "not_needed"] },
    bundleReason: { type: "string", minLength: 1, maxLength: 500 },
    tradeoffs: {
      type: "array",
      minItems: 0,
      maxItems: 6,
      items: { type: "string", minLength: 1, maxLength: 300 },
    },
  },
} as const;

const advisorResultKeys = ["projectSummary", "recommendedProducts", "bundleFit", "bundleReason", "tradeoffs"];
const recommendationKeys = ["slug", "priority", "reason"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actualKeys = Object.keys(value).sort();
  const expectedKeys = [...keys].sort();
  return actualKeys.length === expectedKeys.length && actualKeys.every((key, index) => key === expectedKeys[index]);
}

function isValueIn<T extends readonly string[]>(values: T, value: unknown): value is T[number] {
  return typeof value === "string" && values.includes(value as T[number]);
}

function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

export function parseAdvisorRequest(input: unknown): AdvisorRequestParseResult {
  if (!isRecord(input)) return { ok: false, fieldErrors: { request: "invalid_request" } };

  const fieldErrors: Record<string, string> = {};
  const locale = input.locale;
  const projectBrief = typeof input.projectBrief === "string" ? input.projectBrief.trim() : "";
  const projectType = input.projectType;
  const priorities = input.priorities;

  if (locale !== "en" && locale !== "zh") fieldErrors.locale = "invalid_locale";
  if (projectBrief.length < 20 || projectBrief.length > 2000) fieldErrors.projectBrief = "project_brief_length";
  if (projectType !== undefined && !isValueIn(advisorProjectTypes, projectType)) fieldErrors.projectType = "invalid_project_type";
  if (!Array.isArray(priorities)) {
    fieldErrors.priorities = "invalid_priorities";
  } else if (priorities.some((priority) => !isValueIn(advisorPriorities, priority))) {
    fieldErrors.priorities = "invalid_priorities";
  }

  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };

  const uniquePriorities = [...new Set(priorities as AdvisorPriority[])];
  return {
    ok: true,
    value: {
      locale: locale as Locale,
      projectBrief,
      ...(projectType === undefined ? {} : { projectType: projectType as AdvisorProjectType }),
      priorities: uniquePriorities,
    },
  };
}

export function isAdvisorResult(input: unknown): input is AdvisorResult {
  if (!isRecord(input) || !hasExactKeys(input, advisorResultKeys)) return false;
  if (!isNonEmptyString(input.projectSummary, 600) || !isValueIn(["recommended", "optional", "not_needed"] as const, input.bundleFit)) return false;
  if (!isNonEmptyString(input.bundleReason, 500) || !Array.isArray(input.tradeoffs) || input.tradeoffs.length > 6) return false;
  if (input.tradeoffs.some((tradeoff) => !isNonEmptyString(tradeoff, 300))) return false;
  if (!Array.isArray(input.recommendedProducts) || input.recommendedProducts.length < 1 || input.recommendedProducts.length > 4) return false;

  const slugs = new Set<string>();
  return input.recommendedProducts.every((recommendation) => {
    if (!isRecord(recommendation) || !hasExactKeys(recommendation, recommendationKeys)) return false;
    if (!isValueIn(advisorProductSlugs, recommendation.slug)) return false;
    if (!isValueIn(["primary", "supporting"] as const, recommendation.priority)) return false;
    if (!isNonEmptyString(recommendation.reason, 500) || slugs.has(recommendation.slug)) return false;
    slugs.add(recommendation.slug);
    return true;
  });
}
