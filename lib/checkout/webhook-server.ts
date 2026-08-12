import "server-only";

import { sendOrderConfirmationIfNeeded } from "../email/confirmation-service";
import { sendWithResend } from "../email/resend";
import { createOrderRepository } from "../orders/server-repository";
import { verifyStripeWebhookEvent } from "../stripe/webhook";
import { processVerifiedStripeEvent } from "./webhook-service";

export async function processServerStripeWebhook(rawBody: string, signature: string | null) {
  const event = verifyStripeWebhookEvent(rawBody, signature);
  const repository = createOrderRepository();

  const result = await processVerifiedStripeEvent(event, {
    findById: async (orderId) => {
      const order = await repository.findById(orderId);
      if (!order) return null;

      return {
        currency: order.currency,
        customerEmail: order.customer_email,
        id: order.id,
        publicReference: order.public_reference,
        status: order.status,
        stripeCheckoutSessionId: order.stripe_checkout_session_id,
        totalAmount: order.total_amount,
      };
    },
    transitionFromCheckout: (orderId, nextStatus) => repository.transitionFromCheckout(orderId, nextStatus),
  });

  if (result.confirmationOrderId) {
    await sendOrderConfirmationIfNeeded(result.confirmationOrderId, {
      findConfirmationOrder: (orderId) => repository.findConfirmationOrder(orderId),
      markConfirmationEmailSent: (orderId, messageId, sentAt) => repository.markConfirmationEmailSent(orderId, messageId, sentAt),
      send: (message) => sendWithResend(message),
    });
  }

  return result;
}
