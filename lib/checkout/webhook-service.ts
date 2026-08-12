import type Stripe from "stripe";

import type { OrderStatus } from "../orders/domain";

export type StripeWebhookOrder = {
  currency: string;
  customerEmail: string;
  id: string;
  publicReference: string;
  status: OrderStatus;
  stripeCheckoutSessionId: string | null;
  totalAmount: number;
};

export type StripeWebhookRepository = {
  findById: (orderId: string) => Promise<StripeWebhookOrder | null>;
  transitionFromCheckout: (orderId: string, nextStatus: "paid" | "failed") => Promise<"updated" | "unchanged">;
};

export type StripeWebhookOutcome = "already_processed" | "ignored" | "not_paid" | "rejected" | "updated";
export type StripeWebhookResult = { confirmationOrderId?: string; outcome: StripeWebhookOutcome };

const successfulPaymentEvents = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

function isFinalPaidStatus(status: OrderStatus) {
  return status === "paid" || status === "delivery_pending" || status === "delivered";
}

function hasMatchingOrderIdentity(session: Stripe.Checkout.Session, order: StripeWebhookOrder) {
  const orderId = session.metadata?.order_id;
  const publicReference = session.metadata?.public_order_reference;
  const sessionEmail = session.customer_details?.email;

  return orderId === order.id
    && publicReference === order.publicReference
    && session.id === order.stripeCheckoutSessionId
    && session.amount_total === order.totalAmount
    && session.currency?.toUpperCase() === order.currency
    && (!sessionEmail || sessionEmail.trim().toLowerCase() === order.customerEmail.trim().toLowerCase());
}

export async function processVerifiedStripeEvent(event: Stripe.Event, repository: StripeWebhookRepository): Promise<StripeWebhookResult> {
  const isSuccessfulPayment = successfulPaymentEvents.has(event.type);
  const isFailedAsyncPayment = event.type === "checkout.session.async_payment_failed";

  if (!isSuccessfulPayment && !isFailedAsyncPayment) return { outcome: "ignored" };

  const session = event.data.object as Stripe.Checkout.Session;
  const orderId = session.metadata?.order_id;
  if (!orderId) return { outcome: "rejected" };

  const order = await repository.findById(orderId);
  if (!order || !hasMatchingOrderIdentity(session, order)) return { outcome: "rejected" };
  if (isFinalPaidStatus(order.status)) return { confirmationOrderId: order.id, outcome: "already_processed" };
  if (order.status !== "checkout_created") return { outcome: "rejected" };

  if (isFailedAsyncPayment) {
    const result = await repository.transitionFromCheckout(order.id, "failed");
    return { outcome: result === "updated" ? "updated" : "already_processed" };
  }

  if (session.payment_status !== "paid") return { outcome: "not_paid" };

  const result = await repository.transitionFromCheckout(order.id, "paid");
  return { confirmationOrderId: order.id, outcome: result === "updated" ? "updated" : "already_processed" };
}
