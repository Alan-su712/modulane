"use client";

import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./database";
import { readPublicSupabaseEnv } from "./public-env";

export function createBrowserSupabaseClient() {
  const { publishableKey, url } = readPublicSupabaseEnv({
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  });

  return createBrowserClient<Database>(url, publishableKey);
}
