import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "./database";
import { readServerSupabaseEnv } from "./server-env";

export function createServerSupabaseClient() {
  const { secretKey, url } = readServerSupabaseEnv(process.env);

  return createClient<Database>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
