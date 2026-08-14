import "server-only";

import { createOrderRepository } from "../orders/server-repository";
import { createHostedCheckoutSession } from "../stripe/server";
import { startCheckout } from "./service";

function createPublicReference() {
  return `ord_${crypto.randomUUID().replaceAll("-", "")}`;
}

export function startServerCheckout(request: Parameters<typeof startCheckout>[0], origin: string) {
  const repository = createOrderRepository();

  return startCheckout(request, origin, {
    createOrder: (draft) => repository.create(draft),
    createPublicReference,
    createStripeSession: createHostedCheckoutSession,
    attachCheckoutSession: (orderId, sessionId) => repository.attachCheckoutSession(orderId, sessionId),
    updateOrderStatus: (orderId, currentStatus, nextStatus) => repository.updateStatus(orderId, currentStatus, nextStatus),
  });
}
