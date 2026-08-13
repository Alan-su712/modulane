"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronDown, X } from "lucide-react";
import { useState } from "react";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import styles from "./LicensePage.module.css";

const questions: Record<Locale, string[]> = {
  en: [
    "Is this a one-time payment?",
    "Can I use the products for client work?",
    "Do I receive future product updates?",
    "Can I redistribute the source files?",
    "Does one license cover multiple client projects?",
    "Is attribution required?",
  ],
  zh: [
    "这是一笔一次性付款吗？",
    "可以用于客户项目吗？",
    "是否包含后续产品更新？",
    "可以重新分发源文件吗？",
    "一份授权可以覆盖多个客户项目吗？",
    "是否需要署名？",
  ],
};

const answers: Record<Locale, string[]> = {
  en: [
    "Yes. The listed product price is a one-time payment for the product and its commercial license coverage.",
    "Yes. You can modify and use the product for one commercial client project under the commercial license.",
    "Yes. Future Modulane product releases, product updates, and maintenance releases are included at no additional charge.",
    "No. Source files cannot be republished, resold, or distributed as a standalone product.",
    "No. The current commercial license covers one project; additional client projects need another license.",
    "No. Attribution is not required for the permitted commercial project.",
  ],
  zh: [
    "可以。页面列出的产品价格是一次性付款，包含对应产品和商业授权范围。",
    "可以。你可以在商业授权范围内，为一个客户商业项目修改和使用产品。",
    "可以。后续新增产品、产品更新与维护版本均无需额外付费。",
    "不可以。源文件不能作为独立产品重新发布、转售或分发。",
    "不可以。当前商业授权覆盖一个项目；其他客户项目需要另外获得授权。",
    "不需要。对于许可范围内的商业项目，无需署名。",
  ],
};

export function LicensePage({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(0);
  const zh = locale === "zh";
  const faqQuestions = questions[locale];
  const faqAnswers = answers[locale];
  const canDo = zh ? ["用于一个商业项目", "修改并自定义模板", "用于客户项目", "无需署名"] : ["Use in one commercial project", "Modify and customize templates", "Use for client work", "No attribution required"];
  const cannotDo = zh ? ["将源文件作为自己的产品重新分发", "转售未经修改的文件", "公开发布可下载的源文件"] : ["Redistribute source files as your own product", "Resell unchanged files", "Publish downloadable source files publicly"];
  const glance = zh
    ? [["付款方式", "一次性付款"], ["商业项目", "允许客户项目"], ["项目范围", "一个商业项目"], ["署名", "无需署名"], ["后续权益", "包含未来产品与更新"]]
    : [["Payment", "One-time payment"], ["Commercial projects", "Client work allowed"], ["Project scope", "One commercial project"], ["Attribution", "No attribution required"], ["Future releases", "Future product updates included"]];
  const afterPurchase = zh ? ["下载已购买产品", "获取产品更新", "保留订单与授权记录"] : ["Download purchased products", "Receive product updates", "Keep your order and license record"];

  return <main className={styles.main}>
    <header className={styles.header}>
      <p className={styles.eyebrow}>{zh ? "授权说明" : "License"}</p>
      <h1>{zh ? "商业授权" : "Commercial License"}</h1>
      <span>{zh ? "清晰、简单，面向真实商业项目的产品授权。" : "Clear, simple coverage for real commercial product work."}</span>
    </header>

    <section className={styles.summary} aria-label={zh ? "授权摘要" : "License summary"}>
      <div className={styles.summaryBlock}>
        <p className={styles.eyebrow}>{zh ? "授权范围" : "What you can do"}</p>
        <h2>{zh ? "为一个商业项目使用" : "Use for one commercial project"}</h2>
        <div className={styles.summaryList}>{canDo.map((item) => <p key={item}><Check aria-hidden="true" size={15} />{item}</p>)}</div>
      </div>
      <div className={styles.summaryBlock}>
        <p className={styles.eyebrow}>{zh ? "边界说明" : "Keep the boundary clear"}</p>
        <h2>{zh ? "源文件不作为独立产品分发" : "Keep source files out of redistribution"}</h2>
        <div className={styles.summaryList}>{cannotDo.map((item) => <p key={item}><X aria-hidden="true" size={15} />{item}</p>)}</div>
      </div>
      <aside className={styles.bundlePanel}>
        <p className={styles.eyebrow}>{zh ? "计划通" : "Modulane All-Access Bundle"}</p>
        <strong>$249</strong>
        <span>{zh ? "一份商业授权覆盖全部六个产品。" : "Commercial license coverage for all six products."}</span>
        <Link className={styles.bundleLink} href={localePath(locale, "/products/all-access")}>{zh ? "查看计划通" : "Explore the bundle"}<ArrowRight aria-hidden="true" size={15} /></Link>
      </aside>
    </section>

    <section className={styles.faqLayout}>
      <section className={styles.faq} aria-labelledby="license-faq-title">
        <p className={styles.eyebrow}>{zh ? "常见问题" : "FAQ"}</p>
        <h2 id="license-faq-title">{zh ? "关于授权的常见问题" : "Frequently asked questions"}</h2>
        {faqQuestions.map((question, index) => {
          const answerId = `license-faq-answer-${index}`;
          const questionId = `license-faq-question-${index}`;
          const expanded = open === index;
          return <div className={styles.faqItem} key={question}>
            <button aria-controls={answerId} aria-expanded={expanded} id={questionId} onClick={() => setOpen(expanded ? -1 : index)} type="button"><span>{question}</span><ChevronDown aria-hidden="true" className={expanded ? styles.chevronOpen : styles.chevron} size={16} /></button>
            <div aria-labelledby={questionId} className={`${styles.answer} ${expanded ? styles.answerOpen : ""}`} id={answerId} role="region"><div><p>{faqAnswers[index]}</p></div></div>
          </div>;
        })}
      </section>

      <aside className={styles.glance} aria-labelledby="license-glance-title">
        <h2 className={`${styles.eyebrow} ${styles.glanceLabel}`} id="license-glance-title">{zh ? "授权概览" : "LICENSE AT A GLANCE"}</h2>
        <p className={styles.glanceIntro}>{zh ? "购买前先看清楚" : "The practical coverage"}</p>
        <dl className={styles.glanceList}>{glance.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <p className={styles.eyebrow}>{zh ? "购买后" : "AFTER PURCHASE"}</p>
        <ul className={styles.afterPurchase}>{afterPurchase.map((item) => <li key={item}><Check aria-hidden="true" size={14} />{item}</li>)}</ul>
      </aside>
    </section>
  </main>;
}
