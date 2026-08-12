import type { ProductSlug } from "../../lib/catalog/types";

export type CartNotice = "included-in-all-access" | null;

export type CartFeedback =
  | { kind: "added"; slug: ProductSlug }
  | { kind: "bundle-replaced"; previousItems: ProductSlug[] }
  | { kind: "included-in-all-access"; slug: ProductSlug }
  | { kind: "already-in-cart"; slug: ProductSlug }
  | null;

export type CartState = {
  items: ProductSlug[];
  notice: CartNotice;
  feedback: CartFeedback;
  undoItems: ProductSlug[] | null;
};

export type CartAction =
  | { type: "add"; slug: ProductSlug }
  | { type: "remove"; slug: ProductSlug }
  | { type: "hydrate"; items: ProductSlug[] }
  | { type: "clear-notice" }
  | { type: "clear-feedback" }
  | { type: "undo" };

export const bundleSlug: ProductSlug = "all-access-bundle";

export const initialCartState: CartState = { items: [], notice: null, feedback: null, undoItems: null };

export function cartReducer(state: CartState, action: CartAction): CartState {
  if (action.type === "clear-notice") {
    return { ...state, notice: null };
  }

  if (action.type === "clear-feedback") {
    return { ...state, feedback: null, undoItems: null };
  }

  if (action.type === "undo") {
    if (!state.undoItems) return state;
    return { items: state.undoItems, notice: null, feedback: null, undoItems: null };
  }

  if (action.type === "hydrate") {
    return { items: action.items, notice: null, feedback: null, undoItems: null };
  }

  if (action.type === "remove") {
    return { items: state.items.filter((item) => item !== action.slug), notice: null, feedback: null, undoItems: null };
  }

  if (action.slug === bundleSlug && state.items.includes(bundleSlug)) {
    return { ...state, notice: null, feedback: { kind: "already-in-cart", slug: bundleSlug }, undoItems: null };
  }

  if (action.slug === bundleSlug) {
    const previousItems = state.items.filter((item) => item !== bundleSlug);
    return {
      items: [bundleSlug],
      notice: null,
      feedback: previousItems.length ? { kind: "bundle-replaced", previousItems } : { kind: "added", slug: bundleSlug },
      undoItems: state.items,
    };
  }

  if (state.items.includes(bundleSlug)) {
    return { ...state, notice: "included-in-all-access", feedback: { kind: "included-in-all-access", slug: action.slug }, undoItems: null };
  }

  if (state.items.includes(action.slug)) {
    return { ...state, notice: null, feedback: { kind: "already-in-cart", slug: action.slug }, undoItems: null };
  }

  return { items: [...state.items, action.slug], notice: null, feedback: { kind: "added", slug: action.slug }, undoItems: state.items };
}
