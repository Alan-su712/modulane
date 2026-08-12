export type StripeWebhookEnv = {
  webhookSecret: string;
};

export function readStripeWebhookEnv(env: Record<string, string | undefined> = process.env): StripeWebhookEnv {
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!webhookSecret) throw new Error("缺少服务器端环境变量 STRIPE_WEBHOOK_SECRET。");
  if (!webhookSecret.startsWith("whsec_")) {
    throw new Error("STRIPE_WEBHOOK_SECRET 必须使用 whsec_ 开头的 Webhook Secret。");
  }

  return { webhookSecret };
}
