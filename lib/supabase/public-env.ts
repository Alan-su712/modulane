export type PublicSupabaseEnv = {
  publishableKey: string;
  url: string;
};

export function readPublicSupabaseEnv(env: Record<string, string | undefined>): PublicSupabaseEnv {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url) throw new Error("缺少 NEXT_PUBLIC_SUPABASE_URL，无法创建 Supabase Auth 客户端。");
  if (!publishableKey) throw new Error("缺少 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY，无法创建 Supabase Auth 客户端。");

  return { publishableKey, url };
}
