import type { Database } from "../supabase/database";
import type { Locale } from "../i18n/locales";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];

export type OrderConfirmationSnapshot = OrderRow & { items: OrderItemRow[] };

export type OrderConfirmationEmail = {
  html: string;
  idempotencyKey: string;
  subject: string;
  text: string;
  to: string[];
};

function getLocale(locale: string): Locale {
  return locale === "zh" ? "zh" : "en";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

export function formatOrderAmount(amount: number, currency: string, locale: Locale) {
  const formattedNumber = new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(amount / 100);

  return currency === "USD" ? `US$${formattedNumber}` : `${currency} ${formattedNumber}`;
}

function buildChineseEmail(order: OrderConfirmationSnapshot) {
  const itemLines = order.items.map((item) => [
    `商品：${item.display_name}`,
    `数量：${item.quantity}`,
    `单价：${formatOrderAmount(item.unit_amount, order.currency, "zh")}`,
  ].join("\n")).join("\n\n");
  const total = formatOrderAmount(order.total_amount, order.currency, "zh");

  return {
    subject: `Modulane 订单已确认 · ${order.public_reference}`,
    text: [
      "Modulane",
      "付款成功",
      "订单已确认。",
      "",
      `订单编号：${order.public_reference}`,
      itemLines,
      `总计：${total}`,
      `币种：${order.currency}`,
      "",
      "感谢购买 Modulane 数字产品。",
      "数字产品交付功能仍在处理中，将在订单完成后提供。",
    ].join("\n"),
  };
}

function buildEnglishEmail(order: OrderConfirmationSnapshot) {
  const itemLines = order.items.map((item) => [
    `Items: ${item.display_name}`,
    `Quantity: ${item.quantity}`,
    `Price: ${formatOrderAmount(item.unit_amount, order.currency, "en")}`,
  ].join("\n")).join("\n\n");
  const total = formatOrderAmount(order.total_amount, order.currency, "en");

  return {
    subject: `Your Modulane order is confirmed · ${order.public_reference}`,
    text: [
      "Modulane",
      "Payment successful",
      "Your order has been confirmed.",
      "",
      `Order: ${order.public_reference}`,
      itemLines,
      `Total: ${total}`,
      `Currency: ${order.currency}`,
      "",
      "Thank you for purchasing a Modulane digital product.",
      "Digital product fulfillment is still being processed and will be provided when the order is complete.",
    ].join("\n"),
  };
}

function buildHtml(order: OrderConfirmationSnapshot, heading: string, intro: string, closing: string) {
  const locale = getLocale(order.locale);
  const rows = order.items.map((item) => `<tr><td>${escapeHtml(item.display_name)}</td><td>${item.quantity}</td><td>${escapeHtml(formatOrderAmount(item.unit_amount, order.currency, locale))}</td></tr>`).join("");
  const total = escapeHtml(formatOrderAmount(order.total_amount, order.currency, locale));
  const currencyLabel = locale === "zh" ? "币种" : "Currency";

  return `<!doctype html><html lang="${locale}"><body style="margin:0;background:#f4f0e8;color:#252521;font-family:Arial,sans-serif"><main style="max-width:600px;margin:0 auto;padding:32px 20px"><p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase">Modulane</p><h1 style="font-size:26px;line-height:1.2">${escapeHtml(heading)}</h1><p>${escapeHtml(intro)}</p><p><strong>${escapeHtml(order.public_reference)}</strong></p><table style="width:100%;border-collapse:collapse;margin:24px 0"><thead><tr><th align="left">${locale === "zh" ? "商品" : "Items"}</th><th align="left">${locale === "zh" ? "数量" : "Quantity"}</th><th align="left">${locale === "zh" ? "单价" : "Price"}</th></tr></thead><tbody>${rows}</tbody></table><p><strong>${locale === "zh" ? "总计" : "Total"}：${total}</strong></p><p>${currencyLabel}: ${escapeHtml(order.currency)}</p><p>${escapeHtml(closing)}</p></main></body></html>`;
}

export function buildOrderConfirmationEmail(order: OrderConfirmationSnapshot): OrderConfirmationEmail {
  const locale = getLocale(order.locale);
  const localizedOrder = { ...order, locale };
  const content = locale === "zh" ? buildChineseEmail(localizedOrder) : buildEnglishEmail(localizedOrder);
  const heading = locale === "zh" ? "订单已确认" : "Your order is confirmed";
  const intro = locale === "zh" ? "付款成功，订单已确认。" : "Payment successful. Your order has been confirmed.";
  const closing = locale === "zh"
    ? "数字产品交付功能仍在处理中，将在订单完成后提供。"
    : "Digital product fulfillment is still being processed and will be provided when the order is complete.";

  return {
    html: buildHtml(localizedOrder, heading, intro, closing),
    idempotencyKey: `order-confirmation/${order.id}`,
    subject: content.subject,
    text: content.text,
    to: [order.customer_email],
  };
}
