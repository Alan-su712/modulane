export type ResendEnv = {
  apiKey: string;
  from: string;
};

const developmentFrom = "Modulane <onboarding@resend.dev>";

export function readResendEnv(env: Record<string, string | undefined> = process.env): ResendEnv {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error("缺少服务端环境变量 RESEND_API_KEY。");
  if (!apiKey.startsWith("re_")) throw new Error("RESEND_API_KEY 必须使用 re_ 开头的 Resend API Key。");

  const configuredFrom = env.RESEND_FROM_EMAIL?.trim();
  const from = configuredFrom || (env.NODE_ENV === "development" ? developmentFrom : undefined);
  if (!from) throw new Error("缺少服务端环境变量 RESEND_FROM_EMAIL。");
  if (env.NODE_ENV === "production" && from.toLowerCase().includes("onboarding@resend.dev")) {
    throw new Error("生产环境必须配置已验证域名的 RESEND_FROM_EMAIL。");
  }

  return { apiKey, from };
}
