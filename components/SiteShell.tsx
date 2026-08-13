"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BrainCircuit, ChevronDown, ChevronRight, Menu, ShoppingBag, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { CartDrawer } from "../features/cart/CartDrawer";
import { CartToast } from "../features/cart/CartToast";
import { useCart } from "../features/cart/CartProvider";
import { getProduct } from "../lib/catalog/products";
import type { ProductSlug } from "../lib/catalog/types";
import type { Locale } from "../lib/i18n/locales";
import { localePath, switchLocalePath } from "../lib/i18n/routes";
import { getMotionPreset } from "../lib/motion/presets";
import { ThemeSettings, ThemeShortcut } from "./theme/ThemeToggle";
import { BundleSystemMiniMap } from "./BundleSystemMiniMap";
import styles from "./SiteShell.module.css";

type Props = { children: React.ReactNode; locale: Locale; pathname?: string };

const copy = {
  en: { home: "Home", products: "Products", bundleName: "Modulane All-Access Bundle", bundleEyebrow: "The complete system", bundleEditorial: "Every product. One commercial license. Built to work together as a real toolkit.", bundleNote: "6 products · $249", recommended: "Featured", all: "All products", viewAll: "View all products", templates: "Website templates", kits: "UI kits", dashboards: "Dashboards", aiStartup: "AI & Startup", developerTools: "Developer Tools", productivity: "Productivity", fintech: "Fintech", preview: "Preview Lab", license: "License", admin: "Demo Admin", menu: "Open menu", close: "Close menu", closeNavigation: "Close navigation", cart: "Cart", openCart: "Open cart", language: "Language", appearance: "Appearance", theme: "Theme", secondary: "More", productCount: "products", footer: "Digital building blocks for modern product teams." },
  zh: { home: "首页", products: "产品", bundleName: "计划通", bundleEyebrow: "完整系统", bundleEditorial: "全部产品。一份商业授权。作为一个真实工具箱协同工作。", bundleNote: "6 个产品 · $249", recommended: "精选", all: "全部产品", viewAll: "查看全部产品", templates: "网站模板", kits: "UI 套件", dashboards: "数据面板", aiStartup: "AI 与创业", developerTools: "开发者工具", productivity: "效率工具", fintech: "金融科技", preview: "预览实验室", license: "授权说明", admin: "演示后台", menu: "打开菜单", close: "关闭菜单", closeNavigation: "关闭导航", cart: "购物车", openCart: "打开购物车", language: "语言", appearance: "外观", theme: "主题", secondary: "更多", productCount: "个产品", footer: "为现代产品团队打造的数字构建模块。" },
} as const;

const menuIndex = [
  { category: "dashboards", slug: "metric-dashboard" },
  { category: "aiStartup", slug: "ai-startup-kit" },
  { category: "aiStartup", slug: "saas-launch-kit" },
  { category: "developerTools", slug: "developer-tool-kit" },
  { category: "productivity", slug: "admin-workspace" },
  { category: "fintech", slug: "fintech-launch" },
] as const;

export function SiteShell({ children, locale, pathname = "" }: Props) {
  return <ShellContent locale={locale} pathname={pathname}>{children}</ShellContent>;
}

function ShellContent({ children, locale, pathname }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState<ProductSlug | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const productButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const cartRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const { items, feedback, clearFeedback, undo } = useCart();
  const text = copy[locale];
  const otherLocale = locale === "en" ? "zh" : "en";
  const productLabel = (slug: ProductSlug) => getProduct(slug)?.name[locale] ?? slug;
  const categoryLabel = (key: keyof typeof copy.en) => text[key];
  const hovered = hoveredProduct ? getProduct(hoveredProduct) : undefined;
  const closeProducts = useCallback((restoreFocus = false) => {
    setProductsOpen(false);
    setHoveredProduct(null);
    if (restoreFocus) productButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = (event: PointerEvent) => { if (!menuRef.current?.contains(event.target as Node)) closeProducts(); };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (productsOpen) {
        closeProducts(true);
      }
      setMenuOpen(false);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", escape); };
  }, [closeProducts, productsOpen]);

  // Mega Menu 打开时聚焦首个菜单项
  useEffect(() => {
    if (!productsOpen) return;
    const frame = requestAnimationFrame(() => {
      dropdownRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [productsOpen]);

  // Mobile Sheet 滚动锁 + 焦点循环
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => sheetRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setMenuOpen(false); return; }
      if (event.key !== "Tab") return;
      const focusable = sheetRef.current?.querySelectorAll<HTMLElement>('a[href], button, [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const menuTransition = getMotionPreset("menu", reduceMotion);
  const panelTransition = getMotionPreset("panel", reduceMotion);

  return <>
    <header className={scrolled ? styles.headerScrolled : styles.header}><div className={styles.navbar}>
      <Link className={styles.brand} href={localePath(locale)}>Modulane</Link>
      <nav aria-label={locale === "en" ? "Primary navigation" : "主导航"} className={styles.desktopNav}>
        <Link href={localePath(locale)}>{text.home}</Link>
        <div className={styles.productMenu} ref={menuRef}>
          <button aria-expanded={productsOpen} aria-haspopup="menu" onClick={() => { if (productsOpen) closeProducts(); else setProductsOpen(true); }} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); setProductsOpen(true); } }} ref={productButtonRef} type="button">{text.products}<motion.span animate={{ rotate: productsOpen ? 180 : 0 }} aria-hidden="true" transition={menuTransition}><ChevronDown size={13} /></motion.span></button>
          <AnimatePresence>
            {productsOpen && <motion.div animate={{ opacity: 1, y: 0 }} aria-label={text.products} className={styles.dropdown} exit={{ opacity: 0, y: -4 }} initial={reduceMotion ? false : { opacity: 0, y: -6 }} ref={dropdownRef} role="menu" onKeyDown={(event) => {
              const items = dropdownRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
              if (!items?.length) return;
              const current = Array.from(items).indexOf(document.activeElement as HTMLElement);
              const move = (next: number) => { event.preventDefault(); const target = (next + items.length) % items.length; items[target].focus(); };
              if (event.key === "ArrowDown" || event.key === "ArrowRight") move(current + 1);
              else if (event.key === "ArrowUp" || event.key === "ArrowLeft") move(current - 1);
              else if (event.key === "Home") { event.preventDefault(); items[0].focus(); }
              else if (event.key === "End") { event.preventDefault(); items[items.length - 1].focus(); }
            }} transition={menuTransition}>
              <section className={styles.featured}>
                <p className={styles.featuredEyebrow}>{text.bundleEyebrow}</p>
                <h3 className={styles.featuredTitle}>{text.bundleName}</h3>
                <p className={styles.featuredEditorial}>{text.bundleEditorial}</p>
                <div className={styles.featuredMeta}><strong>$249</strong><span>{text.bundleNote}</span></div>
                 <div className={styles.featuredPreview}><BundleSystemMiniMap locale={locale} /></div>
                <Link className={styles.featuredLink} href={localePath(locale, "/products/all-access")} onClick={() => closeProducts()} role="menuitem">{text.recommended}<ChevronRight aria-hidden="true" size={14} /></Link>
              </section>
              <section className={styles.index}>
                <div className={styles.indexHeader}><span>{text.products}</span><span>{menuIndex.length} {text.productCount}</span></div>
                <div className={styles.indexList}>
                  {menuIndex.map((entry) => {
                    const product = getProduct(entry.slug);
                    if (!product) return null;
                    return <Link
                      className={styles.indexRow}
                      href={localePath(locale, `/products/${entry.slug}`)}
                      key={entry.slug}
                      onClick={() => closeProducts()}
                      onFocus={() => setHoveredProduct(entry.slug)}
                      onMouseEnter={() => setHoveredProduct(entry.slug)}
                      role="menuitem"
                    >
                      <span className={styles.indexCategory}>{categoryLabel(entry.category)}</span>
                      <span className={styles.indexName}>{product.name[locale]}</span>
                      <span className={styles.indexDescriptor}>{product.category[locale]}</span>
                      <ChevronRight aria-hidden="true" className={styles.indexArrow} size={14} />
                    </Link>;
                  })}
                </div>
                <section aria-label={locale === "zh" ? "\u5f53\u524d\u6a21\u5757" : "Product in focus"} className={styles.productFocus} data-testid="product-focus">
                  <div className={styles.productFocusHeader}><span>{locale === "zh" ? "\u5f53\u524d\u6a21\u5757" : "PRODUCT IN FOCUS"}</span>{hovered && <span>{hovered.category[locale]}</span>}</div>
                  {hovered ? <div className={styles.productFocusContent}><div><strong>{hovered.name[locale]}</strong><p>{hovered.summary[locale]}</p></div><Link href={localePath(locale, `/products/${hovered.slug}`)} onClick={() => closeProducts()} role="menuitem">{locale === "zh" ? "\u6253\u5f00\u4ea7\u54c1" : "Open product"}<ChevronRight aria-hidden="true" size={13} /></Link></div> : <div className={styles.productFocusContent}><div><strong>{locale === "zh" ? "\u63a2\u7d22\u4e00\u5957\u4e92\u8054\u7684\u5de5\u5177\u7cfb\u7edf" : "Explore a connected toolkit"}</strong><p>{locale === "zh" ? "\u5c06\u9f20\u6807\u60ac\u505c\u6216\u7126\u70b9\u5230\u4ea7\u54c1\u4e0a\uff0c\u67e5\u770b\u5b83\u5728\u6574\u4f53\u7cfb\u7edf\u4e2d\u7684\u4f5c\u7528\u3002" : "Hover or focus a product to see its role in the system."}</p></div></div>}
                </section>
                <Link className={styles.viewAll} href={localePath(locale, "/products")} onClick={() => closeProducts()} role="menuitem">{text.viewAll}<ChevronRight aria-hidden="true" size={13} /></Link>
              </section>
            </motion.div>}
          </AnimatePresence>
        </div>
        <Link href={localePath(locale, "/preview-lab")}>{text.preview}</Link>
        <Link href={localePath(locale, "/license")}>{text.license}</Link>
        <Link href={localePath(locale, "/orders")}>{locale === "zh" ? "\u652f\u6301\u67e5\u8be2" : "Support"}</Link>
      </nav>
      <div className={styles.tools}><Link href={switchLocalePath(localePath(locale, pathname), otherLocale)}>{locale === "en" ? "中文" : "EN"}</Link><ThemeShortcut locale={locale} /><Link aria-label={locale === "zh" ? "AI 产品顾问" : "AI Advisor"} className={styles.aiAdvisorLink} data-testid="ai-advisor-nav" href={localePath(locale, "/ai-advisor")}><BrainCircuit aria-hidden="true" size={16} /><span>{locale === "zh" ? "AI 产品顾问" : "AI Advisor"}</span></Link><button aria-label={text.openCart} onClick={() => setCartOpen(true)} ref={cartRef} type="button"><ShoppingBag aria-hidden="true" size={16} /><span>{text.cart}</span><AnimatePresence initial={false} mode="popLayout"><motion.b animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.65 }} initial={{ opacity: 0, scale: 0.65 }} key={items.length} transition={getMotionPreset("control", reduceMotion)}>{items.length}</motion.b></AnimatePresence></button><button aria-label={menuOpen ? text.close : text.menu} className={styles.menuButton} onClick={() => setMenuOpen((value) => !value)} ref={menuButtonRef} type="button">{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button></div>
    </div></header>

    <AnimatePresence onExitComplete={() => menuButtonRef.current?.focus()}>
      {menuOpen && <motion.div animate={{ opacity: 1 }} className={styles.sheetBackdrop} exit={{ opacity: 0 }} initial={reduceMotion ? false : { opacity: 0 }} onPointerDown={() => setMenuOpen(false)} transition={panelTransition}>
        <motion.nav animate={{ y: 0 }} aria-label={locale === "en" ? "Mobile navigation" : "移动导航"} aria-modal="true" className={styles.mobileSheet} exit={reduceMotion ? { opacity: 0 } : { y: "100%" }} initial={reduceMotion ? { opacity: 0 } : { y: "100%" }} onPointerDown={(event) => event.stopPropagation()} ref={sheetRef} role="dialog" tabIndex={-1} transition={panelTransition}>
          <header className={styles.sheetHeader}><strong>Modulane</strong><button aria-label={text.closeNavigation} className={styles.sheetClose} onClick={() => setMenuOpen(false)} type="button"><X aria-hidden="true" size={18} /></button></header>
          <div className={styles.sheetPrimary}>
            <Link className={styles.sheetRow} href={localePath(locale)} onClick={() => setMenuOpen(false)}>{text.home}</Link>
            <button aria-expanded={mobileProductsOpen} className={styles.sheetRow} onClick={() => setMobileProductsOpen((value) => !value)} type="button"><span>{text.products}<small>{menuIndex.length} {text.productCount}</small></span><ChevronDown aria-hidden="true" className={mobileProductsOpen ? styles.sheetChevronOpen : undefined} size={15} /></button>
            <AnimatePresence initial={false}>
              {mobileProductsOpen && <motion.div animate={{ opacity: 1, height: "auto" }} className={styles.sheetProducts} exit={{ opacity: 0, height: 0 }} initial={reduceMotion ? false : { opacity: 0, height: 0 }} transition={menuTransition}>
                <Link href={localePath(locale, "/products/all-access")} onClick={() => setMenuOpen(false)}><strong>{text.bundleName}</strong><small>{text.bundleNote}</small></Link>
                {menuIndex.map((entry) => <Link href={localePath(locale, `/products/${entry.slug}`)} key={entry.slug} onClick={() => setMenuOpen(false)}>{productLabel(entry.slug)}<small>{categoryLabel(entry.category)}</small></Link>)}
                <Link href={localePath(locale, "/products")} onClick={() => setMenuOpen(false)}>{text.viewAll}</Link>
              </motion.div>}
            </AnimatePresence>
            <Link className={styles.sheetRow} href={localePath(locale, "/preview-lab")} onClick={() => setMenuOpen(false)}>{text.preview}</Link>
            <Link className={styles.sheetRow} href={localePath(locale, "/ai-advisor")} onClick={() => setMenuOpen(false)}>{locale === "zh" ? "AI 产品顾问" : "AI Advisor"}</Link>
            <Link className={styles.sheetRow} href={localePath(locale, "/license")} onClick={() => setMenuOpen(false)}>{text.license}</Link>
            <Link className={styles.sheetRow} href={localePath(locale, "/orders")} onClick={() => setMenuOpen(false)}>{locale === "zh" ? "\u652f\u6301\u67e5\u8be2" : "Support"}</Link>
          </div>
          <div className={styles.sheetSecondary}>
             <p>{locale === "zh" ? "\u8bbe\u7f6e / \u66f4\u591a" : "SETTINGS / MORE"}</p>
            <Link className={styles.sheetRow} href={switchLocalePath(localePath(locale, pathname), otherLocale)} onClick={() => setMenuOpen(false)}>{text.language} <span>{locale === "en" ? "中文" : "EN"}</span></Link>
            <div className={styles.sheetRow}><span>{text.appearance}</span><ThemeSettings locale={locale} /></div>
            <Link className={styles.sheetAdmin} href={localePath(locale, "/demo-admin")} onClick={() => setMenuOpen(false)}>{text.admin}</Link>
          </div>
        </motion.nav>
      </motion.div>}
    </AnimatePresence>

    {children}
    <footer className={styles.footer}><div><strong>Modulane</strong><p>{text.footer}</p></div><div><p>{text.products}</p><Link href={localePath(locale, "/products")}>{text.all}</Link><Link href={localePath(locale, "/products/templates")}>{text.templates}</Link><Link href={localePath(locale, "/products/ui-kits")}>{text.kits}</Link></div><div><p>{locale === "en" ? "Explore" : "探索"}</p><Link href={localePath(locale, "/preview-lab")}>{text.preview}</Link><Link href={localePath(locale, "/license")}>{text.license}</Link><Link href={localePath(locale, "/orders")}>{locale === "zh" ? "\u652f\u6301\u67e5\u8be2" : "Support"}</Link><Link href={localePath(locale, "/demo-admin")}>{text.admin}</Link></div></footer>
    <CartDrawer locale={locale} onClose={() => setCartOpen(false)} open={cartOpen} returnFocusRef={cartRef} />
    <AnimatePresence mode="popLayout">{feedback && <CartToast feedback={feedback} key="cart-toast" locale={locale} onClose={clearFeedback} onOpenCart={() => { clearFeedback(); setCartOpen(true); }} onUndo={undo} />}</AnimatePresence>
  </>;
}
