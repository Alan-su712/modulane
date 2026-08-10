import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetail } from "../../../../components/ProductDetail";
import { products, getProduct } from "../../../../lib/catalog/products";
import { getLocale } from "../../../../lib/i18n/locales";

type ProductPageProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  const locale = getLocale(localeParam);
  const product = getProduct(slug);
  if (!locale || !product) return {};

  const title = product.name[locale];
  const description = product.summary[locale];
  return { title, description, alternates: { canonical: `/${locale}/products/${product.slug}`, languages: { en: `/en/products/${product.slug}`, zh: `/zh/products/${product.slug}` } }, openGraph: { title, description } };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale: localeParam, slug } = await params;
  const locale = getLocale(localeParam);
  const product = getProduct(slug);
  if (!locale || !product) notFound();

  return <ProductDetail locale={locale} product={product} related={products.filter((item) => item.slug !== product.slug).slice(0, 3)} />;
}
