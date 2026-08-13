import type { Locale } from "../i18n/locales";
import type { OrderStatus } from "../orders/domain";

export type CheckoutDisplayStatus = OrderStatus | "not_found" | "payment_processing" | "confirmation_delayed";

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

  if (status === "payment_processing") {
    return isZh
      ? { title: "\u4ed8\u6b3e\u786e\u8ba4\u4ecd\u5728\u5904\u7406\u4e2d", detail: "\u4ed8\u6b3e\u53ef\u80fd\u5df2\u7ecf\u5b8c\u6210\uff0c\u4f46\u7b7e\u540d\u786e\u8ba4\u4ecd\u5728\u5904\u7406\u4e2d\u3002\u8bf7\u7a0d\u540e\u67e5\u8be2\u8ba2\u5355\u72b6\u6001\u3002" }
      : { title: "Payment confirmation is still processing", detail: "Your payment may already have completed, but the signed payment confirmation is still being processed. Check your order status shortly." };
  }

  if (status === "confirmation_delayed") {
    return isZh
      ? { title: "\u4ed8\u6b3e\u786e\u8ba4\u65f6\u95f4\u8f83\u957f", detail: "\u4ed8\u6b3e\u53ef\u80fd\u5df2\u7ecf\u5b8c\u6210\uff0c\u4f46\u7b7e\u540d\u4ed8\u6b3e\u786e\u8ba4\u5c1a\u672a\u5230\u8fbe\u5f53\u524d\u73af\u5883\u3002\u8bf7\u4fdd\u7559\u8ba2\u5355\u516c\u5f00\u7f16\u53f7\uff0c\u7a0d\u540e\u518d\u67e5\u8be2\u3002" }
      : { title: "Payment confirmation is taking longer than expected", detail: "Your payment may already have completed, but the signed payment confirmation has not reached this environment yet. Keep your order reference and check again shortly." };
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
