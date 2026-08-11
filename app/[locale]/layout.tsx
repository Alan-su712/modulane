import type { Metadata } from "next";
import { Instrument_Sans, Noto_Sans_SC, Noto_Serif_SC, Sora } from "next/font/google";
import { notFound } from "next/navigation";

import { getLocale } from "../../lib/i18n/locales";
import { getLocaleTypography } from "../../lib/i18n/typography";

const instrumentSans = Instrument_Sans({ display: "swap", subsets: ["latin"], variable: "--font-en-body", weight: "variable" });
const sora = Sora({ display: "swap", subsets: ["latin"], variable: "--font-en-display", weight: "variable" });
const notoSansSC = Noto_Sans_SC({ display: "swap", preload: false, variable: "--font-zh-body", weight: "variable" });
const notoSerifSC = Noto_Serif_SC({ display: "swap", preload: false, variable: "--font-zh-display", weight: "variable" });

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = getLocale(localeParam);

  if (!locale) return {};

  const isEnglish = locale === "en";
  const title = isEnglish ? "Modulane · Digital building blocks" : "Modulane · 数字构建模块";
  const description = isEnglish ? "Production-minded templates and UI kits for modern SaaS teams." : "为现代 SaaS 团队提供可直接起步的网站模板与 UI 套件。";

  return { title, description, alternates: { canonical: `/${locale}`, languages: { en: "/en", zh: "/zh" } }, openGraph: { title, description, locale: isEnglish ? "en_US" : "zh_CN" } };
}

export default async function LocaleLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale: localeParam } = await params;
  const locale = getLocale(localeParam);
  if (!locale) notFound();

  const typography = getLocaleTypography(locale);
  const fontVariables = `${instrumentSans.variable} ${sora.variable} ${notoSansSC.variable} ${notoSerifSC.variable}`;
  return <div className={`${fontVariables} ${typography.className}`} lang={locale}>{children}</div>;
}
