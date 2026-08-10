import type { Locale } from "../i18n/locales";

export type ProductSlug =
  | "saas-launch-kit"
  | "metric-dashboard"
  | "ai-startup-kit"
  | "developer-tool-kit"
  | "fintech-launch"
  | "admin-workspace"
  | "all-access-bundle";

export type ProductKind = "single" | "bundle";

export type Product = {
  slug: ProductSlug;
  kind: ProductKind;
  price: number;
  currency: "USD";
  category: Record<Locale, string>;
  name: Record<Locale, string>;
  summary: Record<Locale, string>;
  included: Record<Locale, string[]>;
  technologies: string[];
};
