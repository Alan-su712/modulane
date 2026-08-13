"use client";

import Link from "next/link";
import { ArrowRight, Check, Edit3, Info, Plus, RefreshCw } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CustomSelect } from "../../components/ui/CustomSelect";
import {
  isAdvisorResult,
  parseAdvisorRequest,
  type AdvisorPriority,
  type AdvisorProjectType,
  type AdvisorResult,
} from "../../lib/ai/product-advisor-contract";
import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { calculateAdvisorEconomics, compareBundlePrice } from "./advisor-economics";
import { useCart } from "../cart/CartProvider";
import styles from "./AIAdvisorPage.module.css";

type FormState = {
  projectBrief: string;
  projectType: AdvisorProjectType | "";
  priorities: AdvisorPriority[];
};

type Example = {
  id: string;
  label: Record<Locale, string>;
  projectBrief: Record<Locale, string>;
  projectType: AdvisorProjectType;
  priorities: AdvisorPriority[];
};

const projectTypeOptions: Array<{ value: AdvisorProjectType | ""; label: Record<Locale, string> }> = [
  { value: "", label: { en: "Select a project type", zh: "\u9009\u62e9\u9879\u76ee\u7c7b\u578b" } },
  { value: "saas-product", label: { en: "SaaS product", zh: "SaaS 产品" } },
  { value: "marketing-site", label: { en: "Marketing site", zh: "营销网站" } },
  { value: "ai-product", label: { en: "AI product", zh: "AI 产品" } },
  { value: "internal-tool", label: { en: "Internal tool", zh: "内部工具" } },
  { value: "fintech-product", label: { en: "Fintech product", zh: "金融科技产品" } },
  { value: "developer-tool", label: { en: "Developer tool", zh: "开发者工具" } },
  { value: "other", label: { en: "Other", zh: "其他" } },
];

const priorityOptions: Array<{ value: AdvisorPriority; label: Record<Locale, string> }> = [
  { value: "launch-faster", label: { en: "Launch faster", zh: "快速上线" } },
  { value: "analytics", label: { en: "Analytics", zh: "数据分析" } },
  { value: "ai-workflow", label: { en: "AI workflow", zh: "AI 工作流" } },
  { value: "developer-experience", label: { en: "Developer experience", zh: "开发者体验" } },
  { value: "payments", label: { en: "Payments", zh: "支付流程" } },
  { value: "operations", label: { en: "Operations", zh: "运营管理" } },
];

const examples: Example[] = [
  {
    id: "b2b-saas-launch",
    label: { en: "B2B SaaS launch", zh: "B2B SaaS 发布" },
    projectBrief: {
      en: "A B2B analytics SaaS that needs a launch site, metrics dashboard, and an internal operations workspace.",
      zh: "一个 B2B 数据分析 SaaS，需要营销网站、指标仪表板和内部运营后台。",
    },
    projectType: "saas-product",
    priorities: ["launch-faster", "analytics", "operations"],
  },
  {
    id: "ai-startup-mvp",
    label: { en: "AI startup MVP", zh: "AI 创业产品 MVP" },
    projectBrief: {
      en: "An AI startup MVP that needs a product story, use-case pages, and a simple path from demo to launch.",
      zh: "一个 AI 创业产品 MVP，需要清晰的产品叙事、使用场景页面和从演示到发布的简单路径。",
    },
    projectType: "ai-product",
    priorities: ["launch-faster", "ai-workflow"],
  },
  {
    id: "internal-operations",
    label: { en: "Internal operations platform", zh: "内部运营平台" },
    projectBrief: {
      en: "An internal operations platform for a growing team that needs readable tables, workflows, and shared metrics.",
      zh: "一个面向成长型团队的内部运营平台，需要清晰的表格、工作流程和共享指标。",
    },
    projectType: "internal-tool",
    priorities: ["operations", "analytics", "developer-experience"],
  },
];

const copy = {
  en: {
    eyebrow: "AI PRODUCT ADVISOR",
    title: ["Describe what you're building.", "Get a Modulane setup."],
    intro: "Tell us about your project, priorities, and workflow. The advisor will recommend the Modulane products that fit and explain why.",
    briefLabel: "What are you building?",
    briefPlaceholder: "A B2B analytics SaaS that needs a launch site, metrics dashboard, and an internal operations workspace.",
    briefHint: "A useful brief is 20–2000 characters after trimming.",
    privacyNotice: "Do not include passwords, API keys, or other sensitive information. Your project brief is processed by a third-party AI service to generate recommendations.",
    projectType: "Project type (optional)",
    projectTypePlaceholder: "Select a project type",
    priorities: "What matters most?",
    examples: "START WITH AN EXAMPLE",
    submit: "Recommend my setup",
    loading: "Analyzing your project…",
    guidanceTitle: "HOW IT WORKS",
    guidance: ["Describe your project", "AI matches your requirements to Modulane", "Review the recommended setup"],
    factLabels: ["products", "system", "commercial license"],
    lensTitle: "MATCHING LENS",
    lensItems: [
      { label: "Launch surface", detail: "Marketing site, product pages, and launch path." },
      { label: "Product intelligence", detail: "Metrics, data, and growth signals." },
      { label: "Operating surface", detail: "Internal workflows, tables, and admin surfaces." },
    ],
    resultEyebrow: "RECOMMENDED SETUP",
    aiGeneratedTitle: "AI-GENERATED RECOMMENDATION",
    aiGeneratedNotice: "This recommendation is generated by AI and may contain errors or omissions. For reference only. Product details and pricing are determined by the Modulane catalog.",
    projectRead: "PROJECT READ",
    recommendedProducts: "RECOMMENDED PRODUCTS",
    primary: "PRIMARY",
    supporting: "SUPPORTING",
    reason: "Why it fits",
    viewProduct: "View product",
    edit: "Edit project brief",
    runAgain: "Run again",
    viewRecommended: "View recommended products",
    addRecommended: "Add recommended products",
    bestCompleteFit: "BEST COMPLETE FIT",
    optionalCompleteFit: "ALL-ACCESS OPTION",
    bundleName: "Modulane All-Access Bundle",
    selectedProducts: "Selected products",
    bundlePrice: "All-Access",
    save: (amount: number) => `Save $${amount}`,
    more: (amount: number) => `Full-system coverage for $${amount} more`,
    same: "Same price as the selected products",
    addBundle: "Add All-Access Bundle",
    bundleNote: "One commercial license for the complete Modulane system.",
    lowWeight: "This recommendation keeps the first release focused. You can add more products later.",
    noBundle: "The All-Access Bundle is not needed for this scope.",
    exploreBundle: "Explore All-Access",
    briefError: "Your project brief must be between 20 and 2000 characters after trimming.",
    requestError: "The advisor is temporarily unavailable. Please try again.",
    invalidResult: "The advisor returned an incomplete setup. Please try again.",
  },
  zh: {
    eyebrow: "AI 产品顾问",
    title: ["描述你正在构建的项目。", "获得一套 Modulane 产品建议。"],
    intro: "告诉我们项目目标、重点和工作流程，AI 产品顾问会推荐适合的 Modulane 产品，并说明原因。",
    briefLabel: "你正在构建什么？",
    briefPlaceholder: "一个 B2B SaaS 数据分析产品，需要营销网站、指标仪表板和内部运营后台。",
    briefHint: "项目简介去除首尾空格后需为 20–2000 个字符。",
    privacyNotice: "请勿输入密码、API 密钥或其他敏感信息。项目描述将由第三方 AI 服务处理，以生成产品建议。",
    projectType: "项目类型（可选）",
    projectTypePlaceholder: "选择项目类型",
    priorities: "你最看重什么？",
    examples: "从一个示例开始",
    submit: "推荐产品组合",
    loading: "正在分析项目…",
    guidanceTitle: "工作方式",
    guidance: ["描述你的项目", "AI 将需求匹配到 Modulane", "查看推荐的产品组合"],
    factLabels: ["个产品", "套系统", "商业授权"],
    lensTitle: "匹配视角",
    lensItems: [
      { label: "发布入口", detail: "营销网站、产品页面和发布路径。" },
      { label: "产品洞察", detail: "指标、数据和增长信号。" },
      { label: "运营工作区", detail: "内部流程、表格和管理界面。" },
    ],
    resultEyebrow: "推荐产品组合",
    aiGeneratedTitle: "AI 生成内容",
    aiGeneratedNotice: "本建议由 AI 根据你的项目描述生成，可能存在错误或遗漏，仅供参考。产品信息与价格以 Modulane 当前目录为准。",
    projectRead: "项目判断",
    recommendedProducts: "推荐产品",
    primary: "核心产品",
    supporting: "辅助产品",
    reason: "适配原因",
    viewProduct: "查看产品",
    edit: "编辑项目简介",
    runAgain: "再次分析",
    viewRecommended: "查看推荐产品",
    addRecommended: "加入推荐产品",
    bestCompleteFit: "最佳完整方案",
    optionalCompleteFit: "全套方案选项",
    bundleName: "Modulane 全套方案",
    selectedProducts: "所选产品",
    bundlePrice: "全套方案",
    save: (amount: number) => `节省 $${amount}`,
    more: (amount: number) => `多支付 $${amount} 获得完整系统覆盖`,
    same: "与所选产品价格相同",
    addBundle: "加入全套方案",
    bundleNote: "一份商业授权，覆盖完整 Modulane 系统。",
    lowWeight: "这套建议会让首个版本保持聚焦，之后仍可继续添加产品。",
    noBundle: "当前项目范围不需要全套方案。",
    exploreBundle: "探索全套方案",
    briefError: "项目简介去除首尾空格后需为 20–2000 个字符。",
    requestError: "AI 产品顾问暂时无法完成请求，请稍后重试。",
    invalidResult: "AI 产品顾问返回的产品组合不完整，请重试。",
  },
} as const;

function emptyForm(): FormState {
  return { projectBrief: "", projectType: "", priorities: [] };
}

export function AIAdvisorPage({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const { add, addRecommendedProducts } = useCart();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [result, setResult] = useState<AdvisorResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [briefError, setBriefError] = useState(false);

  const submit = async () => {
    setError(null);
    setBriefError(false);
    const parsed = parseAdvisorRequest({
      locale,
      projectBrief: form.projectBrief,
      ...(form.projectType ? { projectType: form.projectType } : {}),
      priorities: form.priorities,
    });

    if (!parsed.ok) {
      const hasBriefError = parsed.fieldErrors.projectBrief === "project_brief_length";
      setBriefError(hasBriefError);
      setError(hasBriefError ? text.briefError : text.requestError);
      return;
    }

    setResult(null);
    setIsLoading(true);
    try {
      const response = await fetch("/api/ai/product-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.value),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok || !isAdvisorResult(payload)) throw new Error("advisor_unavailable");
      setResult(payload);
    } catch {
      setError(text.requestError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  const applyExample = (example: Example) => {
    setForm({ projectBrief: example.projectBrief[locale], projectType: example.projectType, priorities: [...example.priorities] });
    setError(null);
    setBriefError(false);
  };

  const togglePriority = (priority: AdvisorPriority) => {
    setForm((current) => ({
      ...current,
      priorities: current.priorities.includes(priority)
        ? current.priorities.filter((item) => item !== priority)
        : [...current.priorities, priority],
    }));
  };

  return <main className={styles.main}>
    <header className={styles.hero}>
      <div>
        <p className={styles.eyebrow}>{text.eyebrow}</p>
        <h1>{text.title.map((line) => <span key={line}>{line}</span>)}</h1>
      </div>
      <p className={styles.intro}>{text.intro}</p>
    </header>

    <div className={styles.advisorGrid}>
      <section aria-labelledby="advisor-form-title" className={styles.formPanel}>
        <h2 className={styles.srOnly} id="advisor-form-title">{locale === "zh" ? "项目详情" : "Project details"}</h2>
        <form onSubmit={handleSubmit}>
          <div className={styles.fieldGroup}>
            <label htmlFor="advisor-brief">{text.briefLabel}</label>
            <textarea
              aria-describedby="advisor-brief-hint advisor-brief-privacy advisor-brief-error"
              aria-invalid={briefError}
              id="advisor-brief"
              maxLength={2000}
              onChange={(event) => {
                setForm((current) => ({ ...current, projectBrief: event.target.value }));
                setBriefError(false);
                setError(null);
              }}
              placeholder={text.briefPlaceholder}
              rows={7}
              value={form.projectBrief}
            />
            <div className={styles.fieldMeta}>
              <span id="advisor-brief-hint">{text.briefHint}</span>
              <span>{form.projectBrief.length}/2000</span>
            </div>
            <p className={styles.privacyNotice} id="advisor-brief-privacy"><Info aria-hidden="true" size={14} /><span>{text.privacyNotice}</span></p>
            {briefError && <p className={styles.fieldError} id="advisor-brief-error">{text.briefError}</p>}
          </div>

          <div className={styles.fieldGroup}>
            <CustomSelect
              className={styles.projectTypeSelect}
              label={text.projectType}
              onChange={(value) => setForm((current) => ({ ...current, projectType: value }))}
              options={projectTypeOptions.map((option) => ({ value: option.value, label: option.label[locale] }))}
              value={form.projectType}
            />
          </div>

          <fieldset className={styles.fieldGroup}>
            <legend>{text.priorities}</legend>
            <div className={styles.checkboxGrid}>
              {priorityOptions.map((option) => <label className={styles.checkboxLabel} key={option.value}>
                <input checked={form.priorities.includes(option.value)} onChange={() => togglePriority(option.value)} type="checkbox" />
                <span>{option.label[locale]}</span>
              </label>)}
            </div>
          </fieldset>

          <div className={styles.examples}>
            <p>{text.examples}</p>
            <div>
              {examples.map((example) => <button key={example.id} onClick={() => applyExample(example)} type="button">{example.label[locale]}</button>)}
            </div>
          </div>

          {error && <p className={styles.formError} role="alert">{error}</p>}
          {isLoading && <p aria-live="polite" className={styles.loading} data-testid="advisor-loading" role="status"><span className={styles.loadingMark} aria-hidden="true" />{text.loading}</p>}
          <button className={styles.submit} disabled={isLoading} type="submit">{isLoading ? text.loading : text.submit}<ArrowRight aria-hidden="true" size={16} /></button>
        </form>
      </section>

      {result ? <ResultPanel
        addBundle={() => add("all-access-bundle")}
        addRecommended={() => addRecommendedProducts(result.recommendedProducts.map((product) => product.slug))}
        locale={locale}
        onEdit={() => { setResult(null); setError(null); }}
        onRunAgain={() => void submit()}
        result={result}
      /> : <GuidancePanel locale={locale} />}
    </div>
  </main>;
}

function GuidancePanel({ locale }: { locale: Locale }) {
  const text = copy[locale];
  return <aside aria-labelledby="advisor-guidance-title" className={styles.guidancePanel} data-testid="advisor-guidance">
    <p className={styles.eyebrow}>{text.guidanceTitle}</p>
    <h2 id="advisor-guidance-title">{locale === "zh" ? "从项目描述开始，得到一套清晰的产品组合。" : "Start with a project brief. Leave with a clear product setup."}</h2>
    <ol className={styles.guidanceList}>
      {text.guidance.map((item, index) => <li key={item}><span>0{index + 1}</span><p>{item}</p></li>)}
    </ol>
    <div className={styles.facts}>
      {["6", "1", "1"].map((value, index) => <div key={text.factLabels[index]}><strong>{value}</strong><span>{text.factLabels[index]}</span></div>)}
    </div>
    <section aria-labelledby="advisor-matching-lens-title" className={styles.matchingLens} data-testid="advisor-matching-lens">
      <div className={styles.lensHeader}><p className={styles.eyebrow} id="advisor-matching-lens-title">{text.lensTitle}</p><span>01–03</span></div>
      <ul className={styles.lensGrid}>
        {text.lensItems.map((item, index) => <li className={styles.lensItem} key={item.label}>
          <span className={styles.lensIndex}>0{index + 1}</span>
          <div><strong>{item.label}</strong><span>{item.detail}</span></div>
        </li>)}
      </ul>
    </section>
  </aside>;
}

function ResultPanel({
  addBundle,
  addRecommended,
  locale,
  onEdit,
  onRunAgain,
  result,
}: {
  addBundle: () => void;
  addRecommended: () => void;
  locale: Locale;
  onEdit: () => void;
  onRunAgain: () => void;
  result: AdvisorResult;
}) {
  const text = copy[locale];
  const economics = calculateAdvisorEconomics(result);
  const bundleComparison = compareBundlePrice(economics.recommendedTotal, economics.bundleTotal);

  return <aside aria-labelledby="advisor-result-title" className={styles.resultPanel} data-testid="advisor-result">
    <div className={styles.resultHeader}>
      <div className={styles.aiDisclosure}>
        <p className={styles.aiDisclosureLabel}><Info aria-hidden="true" size={14} />{text.aiGeneratedTitle}</p>
        <p className={styles.aiDisclosureText}>{text.aiGeneratedNotice}</p>
      </div>
      <p className={styles.eyebrow}>{text.resultEyebrow}</p>
      <h2 id="advisor-result-title">{text.projectRead}</h2>
      <p className={styles.projectSummary}>{result.projectSummary}</p>
    </div>

    <section aria-labelledby="advisor-products-title" className={styles.recommendations}>
      <p className={styles.sectionLabel} id="advisor-products-title">{text.recommendedProducts}</p>
      <ol className={styles.productList}>
        {result.recommendedProducts.map((recommendation, index) => {
          const product = economics.products[index];
          return <li className={styles.productCard} key={recommendation.slug}>
            <span className={styles.productNumber}>0{index + 1}</span>
            <div className={styles.productCardBody}>
              <div className={styles.productCardTop}><div><h3>{product.name[locale]}</h3><span className={styles.priority}>{recommendation.priority === "primary" ? text.primary : text.supporting}</span></div><strong>${product.price}</strong></div>
              <p className={styles.reasonLabel}>{text.reason}</p>
              <p className={styles.reason}>{recommendation.reason}</p>
              <Link href={localePath(locale, `/products/${product.slug}`)}>{text.viewProduct}<ArrowRight aria-hidden="true" size={14} /></Link>
            </div>
          </li>;
        })}
      </ol>
    </section>

    {result.bundleFit === "not_needed" ? <p className={styles.bundleNotNeeded}>{text.noBundle} <Link href={localePath(locale, "/products/all-access")}>{text.exploreBundle}</Link></p> : <section aria-labelledby="advisor-bundle-title" className={styles.bundleCard}>
      <p className={styles.eyebrow}>{result.bundleFit === "recommended" ? text.bestCompleteFit : text.optionalCompleteFit}</p>
      <h3 id="advisor-bundle-title">{text.bundleName}</h3>
      <p className={styles.bundleReason}>{result.bundleReason}</p>
      <dl className={styles.priceCompare}>
        <div><dt>{text.selectedProducts}</dt><dd>${economics.recommendedTotal}</dd></div>
        <div><dt>{text.bundlePrice}</dt><dd>${economics.bundleTotal}</dd></div>
      </dl>
      <p className={styles.bundleDelta}>{bundleComparison.kind === "savings" ? text.save(bundleComparison.amount) : bundleComparison.kind === "more" ? text.more(bundleComparison.amount) : text.same}</p>
      <p className={styles.bundleNote}>{text.bundleNote}</p>
      <button className={styles.bundleButton} onClick={addBundle} type="button"><Plus aria-hidden="true" size={15} />{text.addBundle}</button>
    </section>}

    {result.tradeoffs.length > 0 && <section className={styles.tradeoffs}>
      <p className={styles.sectionLabel}>{locale === "zh" ? "取舍提示" : "TRADEOFFS"}</p>
      <ul>{result.tradeoffs.map((tradeoff) => <li key={tradeoff}><Check aria-hidden="true" size={14} />{tradeoff}</li>)}</ul>
    </section>}

    <p className={styles.lowWeight}>{text.lowWeight}</p>
    <div className={styles.resultActions}>
      <button onClick={onEdit} type="button"><Edit3 aria-hidden="true" size={14} />{text.edit}</button>
      <button onClick={onRunAgain} type="button"><RefreshCw aria-hidden="true" size={14} />{text.runAgain}</button>
      <Link href={localePath(locale, "/products")}><ArrowRight aria-hidden="true" size={14} />{text.viewRecommended}</Link>
      <button className={styles.addRecommended} data-testid="advisor-add-recommended" onClick={addRecommended} type="button"><Plus aria-hidden="true" size={15} />{text.addRecommended}</button>
    </div>
  </aside>;
}
