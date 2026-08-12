import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import type { Database } from "./database";
import { readPublicSupabaseEnv } from "./public-env";

export async function createServerAuthClient() {
  const { publishableKey, url } = readPublicSupabaseEnv(process.env);
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, options, value }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components may not be allowed to write cookies; proxy.ts handles refreshes.
        }
      },
    },
  });
}
