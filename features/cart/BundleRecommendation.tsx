import type { Locale } from "../../lib/i18n/locales";
import type { BundleRecommendation as BundleRecommendationData } from "./bundle-recommendation";
import styles from "./BundleRecommendation.module.css";

type Props = {
  locale: Locale;
  recommendation: BundleRecommendationData;
  compact?: boolean;
  onKeep: () => void;
  onSwitch: () => void;
};

export function BundleRecommendation({ compact = false, locale, onKeep, onSwitch, recommendation }: Props) {
  const zh = locale === "zh";
  return <section aria-labelledby="bundle-recommendation-title" className={`${styles.recommendation} ${compact ? styles.compact : ""}`} data-testid="bundle-recommendation">
    <p className={styles.eyebrow}>{zh ? "你已经选择了全部产品" : "YOU HAVE THE COMPLETE SET"}</p>
    <h3 id="bundle-recommendation-title">{zh ? "改用计划通" : "Switch to Modulane All-Access Bundle"}</h3>
    <p className={styles.body}>{zh ? `购物车中已经包含全部六个产品。改用计划通即可获得完整产品组合，并节省 $${recommendation.savings}。` : `Your cart already includes all six products. Get the same complete system through the All-Access Bundle and save $${recommendation.savings}.`}</p>
    <dl className={styles.comparison}>
      <div><dt>{zh ? "单独购买" : "Individual products"}</dt><dd>${recommendation.individualTotal}</dd></div>
      <div><dt>{zh ? "计划通" : "All-Access Bundle"}</dt><dd>${recommendation.bundleTotal}</dd></div>
      <div><dt>{zh ? "节省" : "You save"}</dt><dd>${recommendation.savings}</dd></div>
    </dl>
    <div className={styles.actions}>
      <button className={styles.primary} onClick={onSwitch} type="button">{zh ? "改用计划通" : "Switch to All-Access Bundle"}</button>
      <button className={styles.secondary} onClick={onKeep} type="button">{zh ? "继续单独购买" : "Keep individual products"}</button>
    </div>
  </section>;
}
