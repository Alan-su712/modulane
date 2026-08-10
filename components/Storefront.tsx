"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useRef, useState } from "react";

import { getCopy } from "../lib/i18n/copy";
import type { Locale } from "../lib/i18n/locales";
import { localePath, switchLocalePath } from "../lib/i18n/routes";
import { ProductCanvas } from "../features/catalog/ProductCanvas";
import { CartDrawer } from "../features/cart/CartDrawer";
import { CartProvider, useCart } from "../features/cart/CartProvider";
import styles from "./Storefront.module.css";

export function Storefront({ locale }: { locale: Locale }) {
  return <CartProvider><StorefrontContent locale={locale} /></CartProvider>;
}

function StorefrontContent({ locale }: { locale: Locale }) {
  const [cartOpen, setCartOpen] = useState(false);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const { items } = useCart();
  const text = getCopy(locale);

  return (
    <>
      <header className={styles.header}>
        <Link className={styles.brand} href={localePath(locale)}>Modulane</Link>
        <nav aria-label="主要导航" className={styles.nav}><a href="#products">{text.catalog}</a><Link href={localePath(locale, "/demo-admin")}>{text.demoAdmin}</Link></nav>
        <div className={styles.tools}>
          <Link href={switchLocalePath(`/${locale}`, locale === "en" ? "zh" : "en")}>{locale === "en" ? "中文" : "EN"}</Link>
          <button aria-label={text.openCart} onClick={() => setCartOpen(true)} ref={cartButtonRef} type="button"><ShoppingBag aria-hidden="true" size={17} /><span>{text.cart}</span><b>{items.length}</b></button>
        </div>
      </header>
      <ProductCanvas locale={locale} />
      <footer className={styles.footer}><span>© 2026 Modulane</span><span>{text.commercialLicense}</span></footer>
      <CartDrawer locale={locale} onClose={() => setCartOpen(false)} open={cartOpen} returnFocusRef={cartButtonRef} />
    </>
  );
}
