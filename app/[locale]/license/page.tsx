import { notFound } from "next/navigation";
import { SiteShell } from "../../../components/SiteShell";
import { LicensePage } from "../../../features/license/LicensePage";
import { getLocale } from "../../../lib/i18n/locales";
export default async function LicenseRoute({ params }: { params: Promise<{ locale: string }> }) { const locale = getLocale((await params).locale); if (!locale) notFound(); return <SiteShell locale={locale} pathname="/license"><LicensePage locale={locale} /></SiteShell>; }
