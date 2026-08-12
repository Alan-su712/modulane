import type { Locale } from "../i18n/locales";

export function getCheckoutSuccessMessage(_sessionStatus: string | undefined, locale: Locale) {
  return locale === "zh"
    ? { title: "正在确认订单", detail: "付款已收到，订单正在确认中。" }
    : { title: "Confirming your order", detail: "Your payment was received and your order is being confirmed." };
}
