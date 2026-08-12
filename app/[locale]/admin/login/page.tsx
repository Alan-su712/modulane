import type { Metadata } from "next";
import { forbidden, notFound, redirect } from "next/navigation";

import { AdminLoginForm } from "../../../../features/admin/AdminLoginForm";
import { getAdminAuthState } from "../../../../lib/admin/server-access";
import { getLocale } from "../../../../lib/i18n/locales";
import { SiteShell } from "../../../../components/SiteShell";
import { pageMetadata } from "../../../../lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale);
  return locale ? pageMetadata(locale, "/admin/login", locale === "zh" ? "Admin 登录｜Modulane" : "Admin sign in | Modulane", locale === "zh" ? "登录 Modulane Demo Admin。" : "Sign in to Modulane Demo Admin.") : {};
}

export default async function AdminLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = getLocale((await params).locale);
  if (!locale) notFound();

  const state = await getAdminAuthState();
  if (state.kind === "authorized") redirect(`/${locale}/demo-admin`);
  if (state.kind !== "unauthenticated") forbidden();

  return <SiteShell locale={locale} pathname="/admin/login"><AdminLoginForm locale={locale} /></SiteShell>;
}
