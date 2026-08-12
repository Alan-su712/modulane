import "server-only";

import Stripe from "stripe";

import { readStripeEnv } from "./server-env";
import { readStripeWebhookEnv } from "./webhook-env";

export class StripeWebhookVerificationError extends Error {}
export class StripeWebhookConfigurationError extends Error {}

export function verifyStripeWebhookEvent(
  rawBody: string,
  signature: string | null,
  env: Record<string, string | undefined> = process.env,
) {
  if (!signature) throw new StripeWebhookVerificationError("缺少 Stripe-Signature 请求头。");

  let stripe: Stripe;
  let webhookSecret: string;

  try {
    stripe = new Stripe(readStripeEnv(env).secretKey);
    webhookSecret = readStripeWebhookEnv(env).webhookSecret;
  } catch {
    throw new StripeWebhookConfigurationError("Stripe Webhook 服务器端配置无效。");
  }

  try {
    return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    throw new StripeWebhookVerificationError("Stripe Webhook 签名或载荷无效。");
  }
}
