import type { ProductSlug } from "../../lib/catalog/types";

export type CartNotice = "included-in-all-access" | null;

export type CartState = {
  items: ProductSlug[];
  notice: CartNotice;
};

export type CartAction =
  | { type: "add"; slug: ProductSlug }
  | { type: "remove"; slug: ProductSlug }
  | { type: "hydrate"; items: ProductSlug[] }
  | { type: "clear-notice" };

export const bundleSlug: ProductSlug = "all-access-bundle";

export const initialCartState: CartState = { items: [], notice: null };

export function cartReducer(state: CartState, action: CartAction): CartState {
  if (action.type === "clear-notice") {
    return { ...state, notice: null };
  }

  if (action.type === "hydrate") {
    return { items: action.items, notice: null };
  }

  if (action.type === "remove") {
    return { items: state.items.filter((item) => item !== action.slug), notice: null };
  }

  if (action.slug === bundleSlug) {
    return { items: [bundleSlug], notice: null };
  }

  if (state.items.includes(bundleSlug)) {
    return { ...state, notice: "included-in-all-access" };
  }

  if (state.items.includes(action.slug)) {
    return { ...state, notice: null };
  }

  return { items: [...state.items, action.slug], notice: null };
}
