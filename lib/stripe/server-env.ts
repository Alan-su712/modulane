export type StripeEnv = {
  secretKey: string;
};

export function readStripeEnv(env: Record<string, string | undefined> = process.env): StripeEnv {
  const secretKey = env.STRIPE_SECRET_KEY?.trim();

  if (!secretKey) throw new Error("缺少服务端环境变量 STRIPE_SECRET_KEY。");
  if (!secretKey.startsWith("sk_test_") && !secretKey.startsWith("sk_live_")) {
    throw new Error("STRIPE_SECRET_KEY 必须使用 sk_test_ 或 sk_live_ 开头的 Secret Key。");
  }

  return { secretKey };
}
