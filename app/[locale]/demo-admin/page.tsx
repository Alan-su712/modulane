import { notFound } from "next/navigation";

import { DemoAdmin } from "../../../features/demo-admin/DemoAdmin";
import { getLocale } from "../../../lib/i18n/locales";

export default async function DemoAdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = getLocale(localeParam);
  if (!locale) notFound();

  return <DemoAdmin locale={locale} />;
}
