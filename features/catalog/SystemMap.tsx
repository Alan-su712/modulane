import type { Product } from "../../lib/catalog/types";
import type { Locale } from "../../lib/i18n/locales";
import { products } from "../../lib/catalog/products";
import { SceneKicker, SceneStatus } from "../showcase/ShowcasePrimitives";
import styles from "./SystemMap.module.css";

const moduleCues: Record<Exclude<Product["slug"], "all-access-bundle">, { en: string; zh: string }> = {
  "saas-launch-kit": { en: "Launch story", zh: "\u53d1\u5e03\u53d9\u4e8b" },
  "metric-dashboard": { en: "KPI signal", zh: "\u6307\u6807\u4fe1\u53f7" },
  "ai-startup-kit": { en: "Prompt loop", zh: "\u63d0\u793a\u8bcd\u5faa\u73af" },
  "developer-tool-kit": { en: "API surface", zh: "API \u8868\u9762" },
  "fintech-launch": { en: "Settlement flow", zh: "\u7ed3\u7b97\u6d41\u7a0b" },
  "admin-workspace": { en: "Ops queue", zh: "\u8fd0\u8425\u961f\u5217" },
};

const singles = products.filter((product): product is Product & { slug: Exclude<Product["slug"], "all-access-bundle"> } => product.kind === "single");

export function SystemMap({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const zh = locale === "zh";

  return <section className={`${styles.map} ${compact ? styles.compact : ""}`} data-modules="6" data-testid="bundle-system-map">
    <header className={styles.mapHeader}><div><SceneKicker>{zh ? "\u7cfb\u7edf\u5730\u56fe" : "System map"}</SceneKicker><h3>{zh ? "\u516d\u4e2a\u8eab\u4efd\uff0c\u5171\u4eab\u4e00\u4e2a\u57fa\u7840\u3002" : "Six identities, one shared foundation."}</h3></div><SceneStatus>{zh ? "\u5df2\u8fde\u63a5" : "Connected"}</SceneStatus></header>
    <div className={styles.modules}>{singles.map((product, index) => <SystemMapModule key={product.slug} locale={locale} product={product} index={index} />)}</div>
    <div className={styles.foundation}><div><SceneKicker>{zh ? "\u5171\u4eab\u57fa\u7840" : "Shared foundation"}</SceneKicker><strong>{zh ? "\u4e00\u4efd\u5546\u4e1a\u6388\u6743" : "One commercial license"}</strong></div><span>{zh ? "\u4ea7\u54c1\u3001\u66f4\u65b0\u4e0e\u7ef4\u62a4\u7248\u672c\u4fdd\u6301\u5728\u540c\u4e00\u5957\u7cfb\u7edf\u91cc\u3002" : "Products, updates, and maintenance stay inside one system."}</span></div>
    <div className={styles.benefits}><span>{zh ? "\u672a\u6765\u6743\u76ca" : "Future access"}</span><strong>{zh ? "\u672a\u6765\u4ea7\u54c1\u4e0e\u66f4\u65b0\u6301\u7eed\u5305\u542b" : "Future products and updates included"}</strong><small>{zh ? "\u65e0\u9700\u989d\u5916\u4ed8\u8d39" : "No additional charge"}</small></div>
  </section>;
}

export function SystemMapModule({ locale, product, index }: { locale: Locale; product: Product; index?: number }) {
  const zh = locale === "zh";
  if (product.slug === "all-access-bundle") return null;
  return <div className={styles.module} data-product-identity={product.slug} data-testid="system-map-module">
    <span>{String((index ?? 0) + 1).padStart(2, "0")}</span><strong>{product.name[locale]}</strong><small>{moduleCues[product.slug][zh ? "zh" : "en"]}</small><i aria-hidden="true" />
  </div>;
}
