"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from "react";

import { products } from "../../lib/catalog/products";
import type { ProductSlug } from "../../lib/catalog/types";
import { cartReducer, initialCartState } from "./cart-reducer";
import { parseStoredCart, serialiseCart } from "./cart-storage";

type CartContextValue = {
  items: ProductSlug[];
  total: number;
  notice: "included-in-all-access" | null;
  feedback: import("./cart-reducer").CartFeedback;
  add: (slug: ProductSlug) => void;
  remove: (slug: ProductSlug) => void;
  clearNotice: () => void;
  clearFeedback: () => void;
  undo: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const ready = useRef(false);

  useEffect(() => {
    dispatch({ type: "hydrate", items: parseStoredCart(window.localStorage.getItem("modulane-cart")) });
    ready.current = true;
  }, []);

  useEffect(() => {
    if (ready.current) window.localStorage.setItem("modulane-cart", serialiseCart(state.items));
  }, [state.items]);

  const value = useMemo<CartContextValue>(() => ({
    items: state.items,
    total: state.items.reduce((sum, slug) => sum + (products.find((product) => product.slug === slug)?.price ?? 0), 0),
    notice: state.notice,
    feedback: state.feedback,
    add: (slug) => dispatch({ type: "add", slug }),
    remove: (slug) => dispatch({ type: "remove", slug }),
    clearNotice: () => dispatch({ type: "clear-notice" }),
    clearFeedback: () => dispatch({ type: "clear-feedback" }),
    undo: () => dispatch({ type: "undo" }),
  }), [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);

  if (!cart) throw new Error("useCart 必须在 CartProvider 内使用");

  return cart;
}
