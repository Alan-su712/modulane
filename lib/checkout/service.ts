import { buildOrderDraft, type OrderDraft, type OrderStatus } from "../orders/domain";
import type { HostedCheckoutSessionInput } from "../stripe/server";
import { getLocale, type Locale } from "../i18n/locales";

type CheckoutRequest = {
  customerEmail: unknown;
  items: unknown;
  locale: unknown;
};

type CreatedOrder = {
  id: string;
  status: OrderStatus;
};

export type CheckoutDependencies = {
  createOrder: (draft: OrderDraft) => Promise<CreatedOrder>;
  createPublicReference: () => string;
  createStripeSession: (input: HostedCheckoutSessionInput) => Promise<{ id: string; url: string }>;
  attachCheckoutSession: (orderId: string, sessionId: string) => Promise<unknown>;
  updateOrderStatus: (orderId: string, currentStatus: OrderStatus, nextStatus: OrderStatus) => Promise<unknown>;
};

export class CheckoutValidationError extends Error {}

function parseRequest(request: CheckoutRequest): { customerEmail: string; items: Array<{ productKey: string; quantity: number }>; locale: Locale } {
  const locale = typeof request.locale === "string" ? getLocale(request.locale) : null;
  if (!locale) throw new CheckoutValidationError("结算语言无效。");
  if (typeof request.customerEmail !== "string") throw new CheckoutValidationError("订单邮箱无效。");
  if (!Array.isArray(request.items)) throw new CheckoutValidationError("订单商品无效。");

  return {
    customerEmail: request.customerEmail,
    items: request.items.map((item) => {
      if (!item || typeof item !== "object") throw new CheckoutValidationError("订单商品无效。");
      const candidate = item as { productKey?: unknown; quantity?: unknown };
      if (typeof candidate.productKey !== "string" || typeof candidate.quantity !== "number") {
        throw new CheckoutValidationError("订单商品无效。");
      }
      return { productKey: candidate.productKey, quantity: candidate.quantity };
    }),
    locale,
  };
}

export async function startCheckout(request: CheckoutRequest, origin: string, dependencies: CheckoutDependencies) {
  const input = parseRequest(request);
  let draft: OrderDraft;

  try {
    draft = buildOrderDraft({
      publicReference: dependencies.createPublicReference(),
      customerEmail: input.customerEmail,
      locale: input.locale,
      items: input.items,
    });
  } catch (error) {
    throw new CheckoutValidationError(error instanceof Error ? error.message : "订单无效。");
  }

  const order = await dependencies.createOrder(draft);
  const successUrl = `${origin}/${draft.locale}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${origin}/${draft.locale}/checkout/cancel`;

  try {
    const session = await dependencies.createStripeSession({
      clientReferenceId: draft.publicReference,
      customerEmail: draft.customerEmail,
      lineItems: draft.items.map((item) => ({
        currency: "usd",
        name: item.displayName,
        quantity: item.quantity,
        unitAmount: item.unitAmount,
      })),
      metadata: { order_id: order.id, public_order_reference: draft.publicReference },
      mode: "payment",
      successUrl,
      cancelUrl,
    });

    await dependencies.attachCheckoutSession(order.id, session.id);
    await dependencies.updateOrderStatus(order.id, "pending", "checkout_created");
    return { orderId: order.id, publicReference: draft.publicReference, url: session.url };
  } catch {
    await dependencies.updateOrderStatus(order.id, "pending", "failed");
    throw new Error("无法创建 Stripe Checkout。");
  }
}
