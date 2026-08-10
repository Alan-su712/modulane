import { notFound } from "next/navigation";
import { SiteShell } from "../../../components/SiteShell";
import { PreviewLab } from "../../../features/preview-lab/PreviewLab";
import { getLocale } from "../../../lib/i18n/locales";
export default async function PreviewLabPage({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); return <SiteShell locale={locale} pathname="/preview-lab"><PreviewLab locale={locale} /></SiteShell>; }
