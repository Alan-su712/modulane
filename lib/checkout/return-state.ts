import type { Locale } from "../i18n/locales";
import type { OrderStatus } from "../orders/domain";

export type CheckoutDisplayStatus = OrderStatus | "not_found";

export function isCheckoutTerminalStatus(status: CheckoutDisplayStatus) {
  return status === "paid" || status === "delivery_pending" || status === "delivered" || status === "failed" || status === "cancelled" || status === "not_found";
}

export function getCheckoutSuccessMessage(status: CheckoutDisplayStatus, locale: Locale) {
  const isZh = locale === "zh";

  if (status === "paid" || status === "delivery_pending" || status === "delivered") {
    return isZh
      ? { title: "付款成功", detail: "订单已确认。" }
      : { title: "Payment successful", detail: "Your order has been confirmed." };
  }

  if (status === "failed" || status === "cancelled") {
    return isZh
      ? { title: "付款未完成", detail: "未能确认付款，请返回产品目录后重试。" }
      : { title: "Payment not completed", detail: "We could not confirm your payment. Return to the catalog and try again." };
  }

  if (status === "not_found") {
    return isZh
      ? { title: "无法找到订单", detail: "未找到对应订单，请返回产品目录后重试。" }
      : { title: "Order not found", detail: "We could not find this order. Return to the catalog and try again." };
  }

  return isZh
    ? { title: "正在确认订单", detail: "付款已收到，订单正在确认中。" }
    : { title: "Confirming your order", detail: "Your payment was received and your order is being confirmed." };
}
