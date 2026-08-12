"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { useState } from "react";

import type { Locale } from "../../lib/i18n/locales";
import styles from "./LicensePage.module.css";

const questions = {
  en: ["Is this a one-time payment?", "Can I use a template for a client?", "Do I receive future updates?", "Can I redistribute the files?"],
  zh: ["这是一笔一次性付款吗？", "可以用于客户项目吗？", "是否包含后续更新？", "可以重新分发文件吗？"],
} as const;

const answers = {
  en: ["Yes. The listed product price is a one-time payment for the product and its commercial license coverage.", "Yes. You can modify the product for one commercial client project under the commercial license.", "Yes. Future updates are included during the license period.", "No. Source files cannot be republished, resold, or distributed as a standalone product."],
  zh: ["是。页面列出的产品价格是一次性付款，包含对应产品和商业授权范围。", "可以。你可以在商业授权范围内，为一个客户商业项目修改和使用产品。", "可以。授权期间包含后续改进与更新。", "不可以。源文件不能作为独立产品重新发布、转售或分发。"],
} as const;

export function LicensePage({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(0);
  const zh = locale === "zh";
  const faqQuestions = questions[locale];
  const faqAnswers = answers[locale];
  const canDo = zh ? ["用于不限数量的商业项目", "修改并自定义模板", "用于客户项目", "无需署名"] : ["Use in unlimited commercial projects", "Modify and customize templates", "Use for client projects", "No attribution required"];
  const cannotDo = zh ? ["将源文件作为自己的产品重新分发", "转售未经修改的文件", "公开发布可下载的源文件"] : ["Redistribute source files as your own product", "Resell unchanged files", "Publish downloadable source files publicly"];

  return <main className={styles.main}>
    <header className={styles.header}><p className={styles.eyebrow}>{zh ? "授权说明" : "License"}</p><h1>{zh ? "商业授权" : "Commercial License"}</h1><span>{zh ? "为现代产品团队提供清晰、简单的商业使用授权。" : "Simple, transparent commercial use for modern product teams."}</span></header>

    <section className={styles.grid} aria-label={zh ? "授权范围" : "License scope"}>
      <div><h2>{zh ? "你可以做什么" : "What you can do"}</h2>{canDo.map((item) => <p key={item}><Check aria-hidden="true" size={15} />{item}</p>)}</div>
      <div><h2>{zh ? "你不能做什么" : "What you cannot do"}</h2>{cannotDo.map((item) => <p key={item}><X aria-hidden="true" size={15} />{item}</p>)}</div>
      <aside><p>{zh ? "计划通" : "Modulane All-Access Bundle"}</p><strong>$249</strong><span>{zh ? "包含全部六个产品的商业授权。" : "Commercial license coverage for all six products."}</span></aside>
    </section>

    <section className={styles.faq} aria-labelledby="license-faq-title"><p className={styles.eyebrow}>{zh ? "常见问题" : "FAQ"}</p><h2 id="license-faq-title">{zh ? "关于授权的常见问题" : "Frequently asked questions"}</h2>{faqQuestions.map((question, index) => {
      const answerId = `license-faq-answer-${index}`;
      const questionId = `license-faq-question-${index}`;
      const expanded = open === index;
      return <div className={styles.faqItem} key={question}>
        <button aria-controls={answerId} aria-expanded={expanded} id={questionId} onClick={() => setOpen(expanded ? -1 : index)} type="button"><span>{question}</span><ChevronDown aria-hidden="true" className={expanded ? styles.chevronOpen : styles.chevron} size={16} /></button>
        <div aria-labelledby={questionId} className={`${styles.answer} ${expanded ? styles.answerOpen : ""}`} id={answerId} role="region"><div><p>{faqAnswers[index]}</p></div></div>
      </div>;
    })}</section>
  </main>;
}
