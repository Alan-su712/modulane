import "server-only";

import { forbidden, redirect } from "next/navigation";

import { authorizeAdminUser, type AdminAuthDecision } from "./access";
import { createServerAuthClient } from "../supabase/server-auth";
import { readPublicSupabaseEnv } from "../supabase/public-env";

export type AdminAuthState =
  | { kind: "authorized"; userId: string }
  | { kind: "forbidden"; userId: string }
  | { kind: "missing_admin_config" }
  | { kind: "missing_supabase_config" }
  | { kind: "unauthenticated" };

function stateFromDecision(decision: AdminAuthDecision, userId?: string): AdminAuthState {
  if (decision === "authorized") return { kind: "authorized", userId: userId! };
  if (decision === "forbidden") return { kind: "forbidden", userId: userId! };
  return { kind: decision };
}

export async function getAdminAuthState(env: Record<string, string | undefined> = process.env): Promise<AdminAuthState> {
  if (authorizeAdminUser(null, env) === "missing_admin_config") return { kind: "missing_admin_config" };

  try {
    readPublicSupabaseEnv(env);
  } catch {
    return { kind: "missing_supabase_config" };
  }

  try {
    const supabase = await createServerAuthClient();
    const { data, error } = await supabase.auth.getClaims();
    const userId = typeof data?.claims?.sub === "string" ? data.claims.sub : undefined;
    if (error || !userId) return { kind: "unauthenticated" };

    return stateFromDecision(authorizeAdminUser(userId, env), userId);
  } catch {
    return { kind: "unauthenticated" };
  }
}

export async function requireAdmin(locale: "en" | "zh", env: Record<string, string | undefined> = process.env) {
  const state = await getAdminAuthState(env);
  if (state.kind === "authorized") return state;
  if (state.kind === "unauthenticated") redirect(`/${locale}/admin/login`);
  forbidden();
}
