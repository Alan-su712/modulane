"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, X } from "lucide-react";
import { useState } from "react";

import type { Locale } from "../../lib/i18n/locales";
import { getMotionPreset } from "../../lib/motion/presets";
import styles from "./LicensePage.module.css";

const questions = ["Is this a one-time payment?", "Can I use a template for a client?", "Do I receive future updates?", "Can I redistribute the files?"];

export function LicensePage({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(0);
  const reduceMotion = useReducedMotion();
  const zh = locale === "zh";
  const faq = zh ? ["这是一次性付款吗？", "可以用于客户项目吗？", "是否包含后续更新？", "可以重新分发文件吗？"] : questions;

  return <main className={styles.main}>
    <header><p>{zh ? "授权说明" : "License"}</p><h1>{zh ? "商业授权" : "Commercial License"}</h1><span>{zh ? "为现代产品团队提供的清晰、简单的商业使用授权。" : "Simple, transparent commercial use for modern product teams."}</span></header>
    <section className={styles.grid}><div><h2>{zh ? "你可以做什么" : "What you can do"}</h2>{[zh ? "用于不限数量的商业项目" : "Use in unlimited commercial projects", zh ? "修改并自定义模板" : "Modify and customize templates", zh ? "用于客户项目" : "Use for client projects", zh ? "不要求署名" : "No attribution required"].map((item) => <p key={item}><Check aria-hidden="true" size={15} />{item}</p>)}</div><div><h2>{zh ? "你不能做什么" : "What you cannot do"}</h2>{[zh ? "将源文件作为自己的产品重新分发" : "Redistribute source files as your own product", zh ? "转售未经修改的文件" : "Resell unchanged files", zh ? "公开发布可下载的源文件" : "Publish downloadable source files publicly"].map((item) => <p key={item}><X aria-hidden="true" size={15} />{item}</p>)}</div><aside><p>{zh ? "全套组合" : "All Access Bundle"}</p><strong>$249</strong><span>{zh ? "包含全部六个产品的商业授权。" : "Commercial license coverage for all six products."}</span></aside></section>
    <section className={styles.faq}><h2>{zh ? "常见问题" : "Frequently asked questions"}</h2>{faq.map((question, index) => <div key={question}><button aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)} type="button">{question}<motion.span animate={{ rotate: open === index ? 180 : 0 }} aria-hidden="true" transition={getMotionPreset("micro", reduceMotion)}><ChevronDown size={15} /></motion.span></button><AnimatePresence initial={false}>{open === index && <motion.p animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} initial={reduceMotion ? false : { height: 0, opacity: 0 }} transition={getMotionPreset("control", reduceMotion)}>{index === 3 ? (zh ? "不可以。源文件不得公开发布或作为独立产品转售。" : "No. Source files cannot be republished or sold as a standalone product.") : (zh ? "这是 Portfolio Demo 的使用说明，不构成法律合同。" : "This is portfolio-demo guidance and not a legal contract.")}</motion.p>}</AnimatePresence></div>)}</section>
  </main>;
}
