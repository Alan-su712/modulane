import type { Locale } from "../i18n/locales";
import type { OrderStatus } from "./domain";

export const orderStatusLabels: Record<OrderStatus, Record<Locale, string>> = {
  cancelled: { en: "Cancelled", zh: "已取消" },
  checkout_created: { en: "Checkout started", zh: "已进入结算" },
  delivered: { en: "Delivered", zh: "已交付" },
  delivery_pending: { en: "Delivery pending", zh: "待交付" },
  failed: { en: "Failed", zh: "失败" },
  paid: { en: "Paid", zh: "已付款" },
  pending: { en: "Pending", zh: "待处理" },
};

export function getOrderStatusLabel(status: OrderStatus, locale: Locale) {
  return orderStatusLabels[status][locale];
}

export function formatOrderAmount(amount: number, currency: string, locale: Locale) {
  const formattedNumber = new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(amount / 100);

  return currency === "USD" ? `US$${formattedNumber}` : `${currency} ${formattedNumber}`;
}

export function formatOrderDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(value));
}
