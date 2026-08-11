"use client";

import Link from "next/link";
import { ChevronDown, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { CartDrawer } from "../features/cart/CartDrawer";
import { CartToast } from "../features/cart/CartToast";
import { CartProvider, useCart } from "../features/cart/CartProvider";
import type { Locale } from "../lib/i18n/locales";
import { localePath, switchLocalePath } from "../lib/i18n/routes";
import styles from "./SiteShell.module.css";

type Props = { children: React.ReactNode; locale: Locale; pathname?: string };

const copy = {
  en: { home: "Home", products: "Products", all: "All products", templates: "Website templates", kits: "UI kits", bundle: "All Access Bundle", preview: "Preview Lab", license: "License", admin: "Demo Admin", menu: "Open menu", close: "Close menu", cart: "Cart", openCart: "Open cart", footer: "Digital building blocks for modern product teams." },
  zh: { home: "首页", products: "产品", all: "全部产品", templates: "网站模板", kits: "UI 套件", bundle: "全套组合", preview: "预览实验室", license: "授权说明", admin: "演示后台", menu: "打开菜单", close: "关闭菜单", cart: "购物车", openCart: "打开购物车", footer: "为现代产品团队打造的数字构建模块。" },
} as const;

export function SiteShell({ children, locale, pathname = "" }: Props) {
  return <CartProvider><ShellContent locale={locale} pathname={pathname}>{children}</ShellContent></CartProvider>;
}

function ShellContent({ children, locale, pathname }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const productButtonRef = useRef<HTMLButtonElement>(null);
  const cartRef = useRef<HTMLButtonElement>(null);
  const { items, feedback, clearFeedback, undo } = useCart();
  const text = copy[locale];
  const otherLocale = locale === "en" ? "zh" : "en";

  useEffect(() => {
    const close = (event: MouseEvent) => { if (!menuRef.current?.contains(event.target as Node)) setProductsOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setProductsOpen(false); setMenuOpen(false); productButtonRef.current?.focus(); } };
    window.addEventListener("mousedown", close); window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", escape); };
  }, []);

  const products = [["/products", text.all], ["/products/templates", text.templates], ["/products/ui-kits", text.kits], ["/products/all-access", text.bundle]] as const;
  return <>
    <header className={styles.header}><div className={styles.navbar}>
      <Link className={styles.brand} href={localePath(locale)}>{"Modulane"}</Link>
      <nav aria-label={locale === "en" ? "Primary navigation" : "主导航"} className={styles.desktopNav}>
        <Link href={localePath(locale)}>{text.home}</Link>
        <div className={styles.productMenu} ref={menuRef}><button aria-expanded={productsOpen} aria-haspopup="menu" onClick={() => setProductsOpen((value) => !value)} ref={productButtonRef} type="button">{text.products}<ChevronDown aria-hidden="true" size={13} /></button>
          {productsOpen && <div className={styles.dropdown} role="menu">{products.map(([href, label]) => <Link href={localePath(locale, href)} key={href} onClick={() => setProductsOpen(false)} role="menuitem">{label}</Link>)}</div>}
        </div>
        <Link href={localePath(locale, "/preview-lab")}>{text.preview}</Link><Link href={localePath(locale, "/license")}>{text.license}</Link><Link href={localePath(locale, "/demo-admin")}>{text.admin}</Link>
      </nav>
      <div className={styles.tools}><Link href={switchLocalePath(localePath(locale, pathname), otherLocale)}>{locale === "en" ? "中文" : "EN"}</Link><button aria-label={text.openCart} onClick={() => setCartOpen(true)} ref={cartRef} type="button"><ShoppingBag aria-hidden="true" size={16} /><span>{text.cart}</span><b>{items.length}</b></button><button aria-label={menuOpen ? text.close : text.menu} className={styles.menuButton} onClick={() => setMenuOpen((value) => !value)} type="button">{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button></div>
    </div></header>
    {menuOpen && <nav aria-label={locale === "en" ? "Mobile navigation" : "移动导航"} className={styles.mobileNav}>{[["", text.home], ["/products", text.all], ["/products/templates", text.templates], ["/products/ui-kits", text.kits], ["/products/all-access", text.bundle], ["/preview-lab", text.preview], ["/license", text.license], ["/demo-admin", text.admin]].map(([href, label]) => <Link href={localePath(locale, href)} key={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}</nav>}
    {children}
    <footer className={styles.footer}><div><strong>Modulane</strong><p>{text.footer}</p></div><div><p>{text.products}</p><Link href={localePath(locale, "/products")}>{text.all}</Link><Link href={localePath(locale, "/products/templates")}>{text.templates}</Link><Link href={localePath(locale, "/products/ui-kits")}>{text.kits}</Link></div><div><p>{locale === "en" ? "Explore" : "探索"}</p><Link href={localePath(locale, "/preview-lab")}>{text.preview}</Link><Link href={localePath(locale, "/license")}>{text.license}</Link><Link href={localePath(locale, "/demo-admin")}>{text.admin}</Link></div></footer>
    <CartDrawer locale={locale} onClose={() => setCartOpen(false)} open={cartOpen} returnFocusRef={cartRef} />
    {feedback && <CartToast feedback={feedback} locale={locale} onClose={clearFeedback} onOpenCart={() => { clearFeedback(); setCartOpen(true); }} onUndo={undo} />}
  </>;
}
