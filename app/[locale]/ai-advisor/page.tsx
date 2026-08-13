import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "../../../components/SiteShell";
import { AIAdvisorPage } from "../../../features/ai-advisor/AIAdvisorPage";
import { getLocale } from "../../../lib/i18n/locales";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  if (!locale) return {};

  return pageMetadata(
    locale,
    "/ai-advisor",
    locale === "zh" ? "Modulane AI 产品顾问" : "Modulane AI Product Advisor",
    locale === "zh"
      ? "描述你的项目，获得一套适合的 Modulane 产品建议。"
      : "Describe your project and get a Modulane product setup that fits.",
  );
}

export default async function AIAdvisorRoute({ params }: { params: Promise<{ locale: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();

  return <SiteShell locale={locale} pathname="/ai-advisor"><AIAdvisorPage locale={locale} /></SiteShell>;
}
