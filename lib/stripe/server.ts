import "server-only";

import Stripe from "stripe";

import { readStripeEnv } from "./server-env";

export type HostedCheckoutSessionInput = {
  clientReferenceId: string;
  customerEmail: string;
  lineItems: Array<{
    currency: "usd";
    name: string;
    quantity: number;
    unitAmount: number;
  }>;
  metadata: {
    order_id: string;
    public_order_reference: string;
  };
  mode: "payment";
  successUrl: string;
  cancelUrl: string;
};

export function createStripeClient() {
  return new Stripe(readStripeEnv().secretKey);
}

export async function createHostedCheckoutSession(input: HostedCheckoutSessionInput) {
  const session = await createStripeClient().checkout.sessions.create({
    mode: input.mode,
    customer_email: input.customerEmail,
    client_reference_id: input.clientReferenceId,
    metadata: input.metadata,
    line_items: input.lineItems.map((lineItem) => ({
      quantity: lineItem.quantity,
      price_data: {
        currency: lineItem.currency,
        unit_amount: lineItem.unitAmount,
        product_data: { name: lineItem.name },
      },
    })),
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
  });

  if (!session.url) throw new Error("Stripe Checkout 未返回重定向地址。");

  return { id: session.id, url: session.url };
}
