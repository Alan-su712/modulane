import { getProduct } from "../catalog/products";
import type { ProductSlug } from "../catalog/types";
import type { Locale } from "../i18n/locales";

export const orderStatuses = ["pending", "checkout_created", "paid", "delivery_pending", "delivered", "failed", "cancelled"] as const;

export type OrderStatus = (typeof orderStatuses)[number];

const statusTransitions: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["checkout_created", "failed", "cancelled"],
  checkout_created: ["paid", "failed", "cancelled"],
  paid: ["delivery_pending"],
  delivery_pending: ["delivered", "failed"],
  delivered: [],
  failed: [],
  cancelled: [],
};

export type OrderItemInput = {
  productKey: string;
  quantity: number;
};

export type OrderItemDraft = {
  productKey: ProductSlug;
  displayName: string;
  quantity: number;
  unitAmount: number;
  lineTotalAmount: number;
};

export type OrderDraft = {
  publicReference: string;
  status: "pending";
  currency: "USD";
  subtotalAmount: number;
  totalAmount: number;
  customerEmail: string;
  locale: Locale;
  items: OrderItemDraft[];
};

export function assertOrderStatusTransition(current: OrderStatus, next: OrderStatus) {
  if (!statusTransitions[current].includes(next)) {
    throw new Error(`不允许订单状态从 ${current} 变更为 ${next}。`);
  }
}

export function buildOrderDraft(input: {
  publicReference: string;
  customerEmail: string;
  locale: Locale;
  items: OrderItemInput[];
}): OrderDraft {
  if (!input.publicReference.trim()) throw new Error("订单公开编号不能为空。");
  if (!input.customerEmail.includes("@")) throw new Error("订单邮箱无效。");
  if (!input.items.length) throw new Error("订单至少需要一项商品。");

  const items = input.items.map(({ productKey, quantity }) => {
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error("订单商品数量必须为正整数。");
    const product = getProduct(productKey);
    if (!product) throw new Error(`目录中不存在商品键：${productKey}。`);
    const unitAmount = product.price * 100;

    return {
      displayName: product.name[input.locale],
      lineTotalAmount: unitAmount * quantity,
      productKey: product.slug,
      quantity,
      unitAmount,
    };
  });
  const subtotalAmount = items.reduce((sum, item) => sum + item.lineTotalAmount, 0);

  return {
    currency: "USD",
    customerEmail: input.customerEmail.trim(),
    items,
    locale: input.locale,
    publicReference: input.publicReference.trim(),
    status: "pending",
    subtotalAmount,
    totalAmount: subtotalAmount,
  };
}
