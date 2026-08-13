import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getLocale } from "../../../lib/i18n/locales";
import { localePath } from "../../../lib/i18n/routes";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/preview-lab", locale === "zh" ? "预览实验室｜Modulane" : "Preview Lab | Modulane", locale === "zh" ? "在交互式界面中探索 Modulane 模板的真实产品片段。" : "Explore real product fragments from Modulane templates in an interactive interface.") : {};
}

export default async function SpatialShowcasePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();
  redirect(localePath(locale, "/preview-lab"));
}
