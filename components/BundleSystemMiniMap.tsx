import { getProduct } from "../lib/catalog/products";
import type { Locale } from "../lib/i18n/locales";
import styles from "./BundleSystemMiniMap.module.css";

const moduleOrder = [
  { slug: "saas-launch-kit", en: "Launch", zh: "\u53d1\u5e03" },
  { slug: "metric-dashboard", en: "Analytics", zh: "\u5206\u6790" },
  { slug: "ai-startup-kit", en: "AI", zh: "AI" },
  { slug: "developer-tool-kit", en: "Developer", zh: "\u5f00\u53d1\u8005" },
  { slug: "fintech-launch", en: "Fintech", zh: "\u91d1\u878d" },
  { slug: "admin-workspace", en: "Operations", zh: "\u8fd0\u8425" },
] as const;

export function BundleSystemMiniMap({ locale }: { locale: Locale }) {
  const zh = locale === "zh";

  return <section aria-label={zh ? "\u8ba1\u5212\u901a\u7cfb\u7edf\u5730\u56fe" : "Bundle system map"} className={styles.map} data-bundle-mini-map="true" data-modules="6" data-testid="bundle-system-mini-map">
    <header className={styles.header}><div><p>{zh ? "\u7cfb\u7edf\u5730\u56fe" : "System map"}</p><strong>{zh ? "\u516d\u4e2a\u6a21\u5757\uff0c\u4e00\u4efd\u6388\u6743" : "Six modules, one license"}</strong></div><span className={styles.status}><i aria-hidden="true" />{zh ? "\u5df2\u8fde\u63a5" : "Connected"}</span></header>
    <div className={styles.modules}>
      {moduleOrder.map((entry, index) => {
        const product = getProduct(entry.slug);
        if (!product) return null;
        return <article className={styles.module} data-product-identity={entry.slug} key={entry.slug}>
          <span>{String(index + 1).padStart(2, "0")}</span>
          <div><strong>{product.name[locale]}</strong><small>{zh ? entry.zh : entry.en}</small></div>
          <i aria-hidden="true" />
        </article>;
      })}
    </div>
    <div className={styles.foundation}><span>{zh ? "\u5171\u4eab\u57fa\u7840" : "Shared foundation"}</span><strong>{zh ? "\u4e00\u4efd\u5546\u4e1a\u6388\u6743" : "One commercial license"}</strong></div>
    <div className={styles.benefit}><span>{zh ? "\u672a\u6765\u6743\u76ca" : "Future access"}</span><strong>{zh ? "\u672a\u6765\u4ea7\u54c1\u4e0e\u66f4\u65b0\u5747\u5df2\u5305\u542b" : "Future releases included"}</strong></div>
  </section>;
}
