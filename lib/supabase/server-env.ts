export type ServerSupabaseEnv = {
  url: string;
  secretKey: string;
};

export function readServerSupabaseEnv(env: Record<string, string | undefined>): ServerSupabaseEnv {
  const url = env.SUPABASE_URL?.trim();
  const secretKey = env.SUPABASE_SECRET_KEY?.trim();

  if (!url) throw new Error("缺少 SUPABASE_URL，无法创建 Supabase 服务端客户端。");
  if (!secretKey) throw new Error("缺少 SUPABASE_SECRET_KEY，无法创建 Supabase 服务端客户端。");
  if (!secretKey.startsWith("sb_secret_")) throw new Error("SUPABASE_SECRET_KEY 必须使用 sb_secret_ 开头的新式 Secret Key。");

  return { secretKey, url };
}
