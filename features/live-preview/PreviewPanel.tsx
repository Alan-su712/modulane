import { getProduct } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import { ProductPreviewFragment } from "./ProductPreviewFragment";
import styles from "./PreviewPanel.module.css";

export function PreviewPanel({ locale, slug }: { locale: Locale; slug: ProductSlug }) {
  const product = getProduct(slug);

  if (!product) return null;

  return (
    <section className={styles.previewSurface} data-product-slug={slug} data-testid="live-preview-surface">
      <header className={styles.previewIdentity}>
        <p>{product.category[locale]}</p>
        <h2>{product.name[locale]}</h2>
        <span>{product.summary[locale]}</span>
      </header>
      <ProductPreviewFragment locale={locale} slug={slug} />
    </section>
  );
}
