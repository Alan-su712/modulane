
import type { Locale } from "../../lib/i18n/locales";
import { SceneBars, SceneCode, SceneKicker, ScenePill, SceneSparkline, SceneStatus } from "./ShowcasePrimitives";
import { showcaseIdentities, type ShowcaseSlug } from "./showcase-identities";
import styles from "./CatalogShowcase.module.css";

type CatalogSlug = ShowcaseSlug;

export function CatalogShowcase({ locale, slug }: { locale: Locale; slug: CatalogSlug }) {
  const content = sceneContent(locale, slug);
  const sceneClass = content.scene === "prompt-result" ? styles.promptResult : content.scene === "request-response" ? styles.requestResponse : styles[content.scene];

  return <div className={`${styles.surface} ${styles[content.scene]}`} data-product-identity={slug} data-scene={content.scene} data-showcase-surface="catalog" data-testid={`catalog-showcase-${slug}`}>
    {content.render()}
  </div>;
}

function sceneContent(locale: Locale, slug: CatalogSlug) {
  const zh = locale === "zh";
  switch (slug) {
    case "saas-launch-kit": return { scene: showcaseIdentities[slug].catalogScene, render: () => <WebsiteScene zh={zh} /> };
    case "metric-dashboard": return { scene: showcaseIdentities[slug].catalogScene, render: () => <CockpitScene zh={zh} /> };
    case "ai-startup-kit": return { scene: showcaseIdentities[slug].catalogScene, render: () => <PromptResultScene zh={zh} /> };
    case "developer-tool-kit": return { scene: showcaseIdentities[slug].catalogScene, render: () => <RequestResponseScene zh={zh} /> };
    case "fintech-launch": return { scene: showcaseIdentities[slug].catalogScene, render: () => <SettlementScene zh={zh} /> };
    case "admin-workspace": return { scene: showcaseIdentities[slug].catalogScene, render: () => <OperationsScene zh={zh} /> };
  }
}

function WebsiteScene({ zh }: { zh: boolean }) {
  return <div className={styles.websiteScene}>
    <div className={styles.siteBar}><strong>MODULANE</strong><span>{zh ? "新品发布" : "New release"}</span><SceneStatus>{zh ? "已上线" : "Live"}</SceneStatus></div>
    <div className={styles.siteNav}><span>{zh ? "产品" : "Product"}</span><span>{zh ? "定价" : "Pricing"}</span><span>{zh ? "案例" : "Stories"}</span></div>
    <div className={styles.siteHero}><SceneKicker>{zh ? "面向增长团队" : "For growth teams"}</SceneKicker><h3>{zh ? "把发布变成一条清晰的路径。" : "Make launch feel like a clear path."}</h3><div className={styles.siteHeroActions}><ScenePill active>{zh ? "开始构建" : "Start building"}</ScenePill><ScenePill>{zh ? "查看案例" : "See stories"}</ScenePill></div></div>
    <div className={styles.siteProof}><div><SceneKicker>{zh ? "产品证明" : "Product proof"}</SceneKicker><strong>4.8×</strong><span>{zh ? "更快的发布节奏" : "faster launch rhythm"}</span></div><div><SceneKicker>{zh ? "信任" : "Trusted by"}</SceneKicker><div className={styles.logoRow}><i /><i /><i /><i /></div></div><div><SceneKicker>{zh ? "转化" : "Conversion"}</SceneKicker><strong>08</strong><span>{zh ? "个已准备区块" : "ready sections"}</span></div></div>
  </div>;
}

function CockpitScene({ zh }: { zh: boolean }) {
  return <div className={styles.cockpitScene}>
    <header><div><SceneKicker>{zh ? "分析驾驶舱" : "Analytics cockpit"}</SceneKicker><strong>{zh ? "本周产品信号" : "Product signals this week"}</strong></div><ScenePill active>{zh ? "30 天" : "30d"}</ScenePill></header>
    <div className={styles.cockpitKpis}><div><span>{zh ? "活跃用户" : "Active"}</span><strong>3,624</strong></div><div><span>{zh ? "增长" : "Growth"}</span><strong>+14.2%</strong></div><div><span>{zh ? "健康度" : "Health"}</span><SceneStatus>{zh ? "稳定" : "Stable"}</SceneStatus></div></div>
    <div className={styles.cockpitChart}><div><SceneKicker>{zh ? "趋势" : "Trend"}</SceneKicker><SceneSparkline /></div><SceneBars values={[42, 68, 54, 78, 65, 88]} /></div>
    <div className={styles.cockpitFooter}><span>{zh ? "分群" : "Segment"}</span><ScenePill>{zh ? "核心产品" : "Core product"}</ScenePill><span>{zh ? "选中行" : "Selected row"}</span><strong>{zh ? "增长工作区" : "Growth workspace"}</strong></div>
  </div>;
}

function PromptResultScene({ zh }: { zh: boolean }) {
  return <div className={styles.promptScene}>
    <div className={styles.promptPane}><header><SceneKicker>{zh ? "提示词工作区" : "Prompt workspace"}</SceneKicker><SceneStatus tone="neutral">{zh ? "草稿" : "Draft"}</SceneStatus></header><ScenePill active>{zh ? "发布叙事" : "Launch narrative"}</ScenePill><p>{zh ? "将研究转成一条可交付的产品故事。" : "Turn research into a shippable product story."}</p><SceneCode lines={["audience: product teams", "tone: precise", "output: launch story"]} /></div>
    <div className={styles.resultPane}><header><SceneKicker>{zh ? "生成结果" : "Generated result"}</SceneKicker><SceneStatus>{zh ? "置信度 92%" : "92% confidence"}</SceneStatus></header><strong>{zh ? "聚焦于购买意图的发布叙事" : "A launch story focused on buyer intent"}</strong><div className={styles.compareBars}><span>{zh ? "清晰度" : "Clarity"}<i style={{ "--bar-size": "88%" } as React.CSSProperties} /></span><span>{zh ? "相关性" : "Relevance"}<i style={{ "--bar-size": "76%" } as React.CSSProperties} /></span></div></div>
  </div>;
}

function RequestResponseScene({ zh }: { zh: boolean }) {
  return <div className={styles.requestScene}>
    <header><div><SceneKicker>{zh ? "开发者控制台" : "Developer console"}</SceneKicker><strong>POST /events</strong></div><SceneStatus>{zh ? "已接收" : "Accepted"}</SceneStatus></header>
    <div className={styles.requestSplit}><div><span className={styles.method}>POST</span><SceneCode lines={["endpoint: /events", "source: app", "mode: async"]} /></div><div className={styles.response}><SceneKicker>{zh ? "响应" : "Response"}</SceneKicker><strong>200</strong><p>{zh ? "事件已接收" : "event accepted"}</p><div className={styles.logLine}><i />{zh ? "日志已写入" : "log written"}</div></div></div>
  </div>;
}

function SettlementScene({ zh }: { zh: boolean }) {
  return <div className={styles.settlementScene}>
    <header><div><SceneKicker>{zh ? "交易活动" : "Transaction activity"}</SceneKicker><strong>{zh ? "今日结算" : "Today settlement"}</strong></div><SceneStatus>{zh ? "已对账" : "Reconciled"}</SceneStatus></header>
    <div className={styles.settlementBody}><div className={styles.settlementTotal}><span>{zh ? "待结算" : "Pending settlement"}</span><strong>$8,420.00</strong><ScenePill active>{zh ? "低风险" : "Low risk"}</ScenePill></div><div className={styles.transactionList}><div><span>INV-2084</span><strong>$2,400</strong><SceneStatus>{zh ? "已确认" : "Confirmed"}</SceneStatus></div><div><span>INV-2081</span><strong>$1,860</strong><SceneStatus tone="warning">{zh ? "审核中" : "Review"}</SceneStatus></div><div><span>INV-2075</span><strong>$930</strong><SceneStatus>{zh ? "已结算" : "Settled"}</SceneStatus></div></div></div>
    <div className={styles.settlementFooter}><span>{zh ? "下一结算节点" : "Next settlement"}</span><strong>14:30 UTC</strong><span>{zh ? "对账状态" : "Reconciliation"}</span><SceneStatus>{zh ? "清晰" : "Clear"}</SceneStatus></div>
  </div>;
}

function OperationsScene({ zh }: { zh: boolean }) {
  return <div className={styles.operationsScene}>
    <aside><strong>{zh ? "运营" : "Ops"}</strong><span>{zh ? "队列" : "Queue"}</span><span>{zh ? "规则" : "Rules"}</span></aside>
    <div className={styles.operationsBody}><header><div><SceneKicker>{zh ? "运营队列" : "Operations queue"}</SceneKicker><strong>12 {zh ? "项开放" : "open"}</strong></div><ScenePill>{zh ? "所有角色" : "All roles"}</ScenePill></header><div className={styles.queueFilters}><ScenePill active>{zh ? "待处理" : "Open"}</ScenePill><ScenePill>{zh ? "高优先级" : "Priority"}</ScenePill></div><div className={styles.queueRow}><strong>{zh ? "访问审核" : "Access review"}</strong><span>R. Chen</span><SceneStatus>{zh ? "就绪" : "Ready"}</SceneStatus></div><div className={styles.queueRow}><strong>{zh ? "账单更新" : "Billing update"}</strong><span>A. King</span><SceneStatus tone="warning">{zh ? "审核中" : "Review"}</SceneStatus></div></div>
  </div>;
}

