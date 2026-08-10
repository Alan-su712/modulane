import { notFound } from "next/navigation";
import { SiteShell } from "../../../../components/SiteShell";
import { AllAccessPage } from "../../../../features/catalog/AllAccessPage";
import { getLocale } from "../../../../lib/i18n/locales";
export default async function AllAccessRoute({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); return <SiteShell locale={locale} pathname="/products/all-access"><AllAccessPage locale={locale} /></SiteShell>; }
