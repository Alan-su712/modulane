"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronRight, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { CartDrawer } from "../features/cart/CartDrawer";
import { CartToast } from "../features/cart/CartToast";
import { CartProvider, useCart } from "../features/cart/CartProvider";
import { getProduct } from "../lib/catalog/products";
import type { ProductSlug } from "../lib/catalog/types";
import type { Locale } from "../lib/i18n/locales";
import { localePath, switchLocalePath } from "../lib/i18n/routes";
import { getMotionPreset } from "../lib/motion/presets";
import styles from "./SiteShell.module.css";

type Props = { children: React.ReactNode; locale: Locale; pathname?: string };

const copy = {
  en: { home: "Home", products: "Products", plan: "Plan", recommended: "Recommended", all: "All products", templates: "Website templates", kits: "UI kits", bundle: "All Access Bundle", preview: "Preview Lab", license: "License", admin: "Demo Admin", menu: "Open menu", close: "Close menu", cart: "Cart", openCart: "Open cart", footer: "Digital building blocks for modern product teams." },
  zh: { home: "首页", products: "产品", plan: "计划通", recommended: "推荐", all: "全部产品", templates: "网站模板", kits: "UI 套件", bundle: "计划通", preview: "预览实验室", license: "授权说明", admin: "演示后台", menu: "打开菜单", close: "关闭菜单", cart: "购物车", openCart: "打开购物车", footer: "为现代产品团队打造的数字构建模块。" },
} as const;

export function SiteShell({ children, locale, pathname = "" }: Props) {
  return <CartProvider><ShellContent locale={locale} pathname={pathname}>{children}</ShellContent></CartProvider>;
}

function ShellContent({ children, locale, pathname }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const productButtonRef = useRef<HTMLButtonElement>(null);
  const groupRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const submenuRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const { items, feedback, clearFeedback, undo } = useCart();
  const text = copy[locale];
  const otherLocale = locale === "en" ? "zh" : "en";
  const productLabel = (slug: ProductSlug) => getProduct(slug)?.name[locale] ?? slug;
  const directProducts = [
    { href: "/products/all-access", label: text.plan, note: text.recommended },
    { href: "/products", label: text.all },
  ];
  const productGroups = [
    { label: text.templates, items: [["/products/saas-launch-kit", productLabel("saas-launch-kit")], ["/products/ai-startup-kit", productLabel("ai-startup-kit")], ["/products/developer-tool-kit", productLabel("developer-tool-kit")], ["/products/fintech-launch", productLabel("fintech-launch")]] },
    { label: text.kits, items: [["/products/metric-dashboard", productLabel("metric-dashboard")], ["/products/admin-workspace", productLabel("admin-workspace")]] },
  ];

  const closeProducts = (restoreFocus = false) => {
    setProductsOpen(false);
    if (restoreFocus) productButtonRef.current?.focus();
  };

  const focusGroup = (index: number) => {
    const next = (index + productGroups.length) % productGroups.length;
    setActiveGroup(next);
    groupRefs.current[next]?.focus();
  };

  useEffect(() => {
    const close = (event: PointerEvent) => { if (!menuRef.current?.contains(event.target as Node)) setProductsOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { closeProducts(productsOpen); setMenuOpen(false); } };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", escape); };
  }, [productsOpen]);

  const menuTransition = getMotionPreset("menu", reduceMotion);

  return <>
    <header className={styles.header}><div className={styles.navbar}>
      <Link className={styles.brand} href={localePath(locale)}>Modulane</Link>
      <nav aria-label={locale === "en" ? "Primary navigation" : "主导航"} className={styles.desktopNav}>
        <Link href={localePath(locale)}>{text.home}</Link>
        <div className={styles.productMenu} ref={menuRef}>
          <button aria-expanded={productsOpen} aria-haspopup="menu" onClick={() => setProductsOpen((value) => !value)} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); setProductsOpen(true); requestAnimationFrame(() => focusGroup(0)); } }} ref={productButtonRef} type="button">{text.products}<motion.span animate={{ rotate: productsOpen ? 180 : 0 }} aria-hidden="true" transition={menuTransition}><ChevronDown size={13} /></motion.span></button>
          <AnimatePresence>
            {productsOpen && <motion.div animate={{ opacity: 1, scale: 1, y: 0 }} aria-label={text.products} className={styles.dropdown} exit={{ opacity: 0, scale: 0.985, y: -5 }} initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: -7 }} role="menu" transition={menuTransition}>
              <div className={styles.groupList}>
                {directProducts.map((item) => <Link className={item.note ? styles.groupDirectRecommended : styles.groupDirect} href={localePath(locale, item.href)} key={item.href} onClick={() => closeProducts()} role="menuitem"><span>{item.label}</span>{item.note && <small>{item.note}</small>}</Link>)}
                {productGroups.map((group, index) => <button aria-expanded={activeGroup === index} aria-haspopup="menu" className={activeGroup === index ? styles.groupActive : undefined} key={group.label} onFocus={() => setActiveGroup(index)} onKeyDown={(event) => { if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); focusGroup(index + (event.key === "ArrowDown" ? 1 : -1)); } else if (event.key === "ArrowRight") { event.preventDefault(); submenuRef.current?.querySelector<HTMLElement>("[role='menuitem']")?.focus(); } }} onMouseEnter={() => setActiveGroup(index)} ref={(node) => { groupRefs.current[index] = node; }} role="menuitem" type="button"><span>{group.label}</span><ChevronRight aria-hidden="true" size={14} /></button>)}
              </div>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div animate={{ opacity: 1, x: 0 }} aria-label={productGroups[activeGroup].label} className={styles.submenu} exit={{ opacity: 0, x: -5 }} key={productGroups[activeGroup].label} initial={reduceMotion ? false : { opacity: 0, x: 7 }} onKeyDown={(event) => { if (event.key === "ArrowLeft") { event.preventDefault(); groupRefs.current[activeGroup]?.focus(); } }} ref={submenuRef} role="menu" transition={menuTransition}>
                  <span>{productGroups[activeGroup].label}</span>
                  {productGroups[activeGroup].items.map(([href, label]) => <Link href={localePath(locale, href)} key={href} onClick={() => closeProducts()} role="menuitem">{label}<ChevronRight aria-hidden="true" size={13} /></Link>)}
                </motion.div>
              </AnimatePresence>
            </motion.div>}
          </AnimatePresence>
        </div>
        <Link href={localePath(locale, "/preview-lab")}>{text.preview}</Link><Link href={localePath(locale, "/license")}>{text.license}</Link><Link href={localePath(locale, "/demo-admin")}>{text.admin}</Link>
      </nav>
      <div className={styles.tools}><Link href={switchLocalePath(localePath(locale, pathname), otherLocale)}>{locale === "en" ? "中文" : "EN"}</Link><button aria-label={text.openCart} onClick={() => setCartOpen(true)} ref={cartRef} type="button"><ShoppingBag aria-hidden="true" size={16} /><span>{text.cart}</span><AnimatePresence initial={false} mode="popLayout"><motion.b animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.65 }} initial={{ opacity: 0, scale: 0.65 }} key={items.length} transition={getMotionPreset("control", reduceMotion)}>{items.length}</motion.b></AnimatePresence></button><button aria-label={menuOpen ? text.close : text.menu} className={styles.menuButton} onClick={() => setMenuOpen((value) => !value)} type="button">{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button></div>
    </div></header>
    <AnimatePresence>{menuOpen && <motion.nav animate={{ opacity: 1, height: "auto" }} aria-label={locale === "en" ? "Mobile navigation" : "移动导航"} className={styles.mobileNav} exit={{ opacity: 0, height: 0 }} initial={reduceMotion ? false : { opacity: 0, height: 0 }} transition={menuTransition}><Link href={localePath(locale)} onClick={() => setMenuOpen(false)}>{text.home}</Link>{directProducts.map((item) => <Link className={item.note ? styles.mobileRecommended : undefined} href={localePath(locale, item.href)} key={item.href} onClick={() => setMenuOpen(false)}>{item.label}{item.note && <small>{item.note}</small>}</Link>)}{productGroups.map((group) => <div className={styles.mobileGroup} key={group.label}><span>{group.label}</span>{group.items.map(([href, label]) => <Link href={localePath(locale, href)} key={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}</div>)}{[["/preview-lab", text.preview], ["/license", text.license], ["/demo-admin", text.admin]].map(([href, label]) => <Link href={localePath(locale, href)} key={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}</motion.nav>}</AnimatePresence>
    {children}
    <footer className={styles.footer}><div><strong>Modulane</strong><p>{text.footer}</p></div><div><p>{text.products}</p><Link href={localePath(locale, "/products")}>{text.all}</Link><Link href={localePath(locale, "/products/templates")}>{text.templates}</Link><Link href={localePath(locale, "/products/ui-kits")}>{text.kits}</Link></div><div><p>{locale === "en" ? "Explore" : "探索"}</p><Link href={localePath(locale, "/preview-lab")}>{text.preview}</Link><Link href={localePath(locale, "/license")}>{text.license}</Link><Link href={localePath(locale, "/demo-admin")}>{text.admin}</Link></div></footer>
    <CartDrawer locale={locale} onClose={() => setCartOpen(false)} open={cartOpen} returnFocusRef={cartRef} />
    <AnimatePresence mode="popLayout">{feedback && <CartToast feedback={feedback} key={`${feedback.kind}-${"slug" in feedback ? feedback.slug : items.join("-")}-${items.length}`} locale={locale} onClose={clearFeedback} onOpenCart={() => { clearFeedback(); setCartOpen(true); }} onUndo={undo} />}</AnimatePresence>
  </>;
}
