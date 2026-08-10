import { notFound } from "next/navigation";

import { Storefront } from "../../components/Storefront";
import { getLocale } from "../../lib/i18n/locales";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = getLocale(localeParam);
  if (!locale) notFound();

  return <Storefront locale={locale} />;
}
