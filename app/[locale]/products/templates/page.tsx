import { notFound } from "next/navigation";
import { SiteShell } from "../../../../components/SiteShell";
import { ProductCatalog } from "../../../../features/catalog/ProductCatalog";
import { getLocale } from "../../../../lib/i18n/locales";
export default async function TemplatesPage({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); const zh = locale === "zh"; return <SiteShell locale={locale} pathname="/products/templates"><ProductCatalog initialCategory="templates" intro={zh ? "为产品发布与增长准备的完整网站模板系统。" : "Complete website systems for product launches and growth."} locale={locale} title={zh ? "网站模板" : "Website templates"} /></SiteShell>; }
