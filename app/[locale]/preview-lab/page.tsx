import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "../../../components/SiteShell";
import { PreviewLab } from "../../../features/preview-lab/PreviewLab";
import { SpatialEntry } from "../../../features/spatial/SpatialEntry";
import { getLocale } from "../../../lib/i18n/locales";
import { pageMetadata } from "../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/preview-lab", locale === "zh" ? "预览实验室｜Modulane" : "Preview Lab | Modulane", locale === "zh" ? "在交互式界面中探索 Modulane 模板的真实产品片段。" : "Explore real product fragments from Modulane templates in an interactive interface.") : {};
}
export default async function PreviewLabPage({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); return <SiteShell locale={locale} pathname="/preview-lab"><PreviewLab locale={locale} /><SpatialEntry compact locale={locale} /></SiteShell>; }
