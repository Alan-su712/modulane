const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type AdminAuthDecision = "authorized" | "unauthenticated" | "forbidden" | "missing_admin_config";

export function authorizeAdminUser(userId: string | null | undefined, env: Record<string, string | undefined>): AdminAuthDecision {
  const adminUserId = env.ADMIN_USER_ID?.trim();
  if (!adminUserId || !uuidPattern.test(adminUserId)) return "missing_admin_config";
  if (!userId) return "unauthenticated";

  return userId.toLowerCase() === adminUserId.toLowerCase() ? "authorized" : "forbidden";
}
