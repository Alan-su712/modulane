import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import { NextResponse as Response } from "next/server";

import type { Database } from "./database";
import { readPublicSupabaseEnv } from "./public-env";

export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let publicEnv;
  try {
    publicEnv = readPublicSupabaseEnv(process.env);
  } catch {
    return Response.next({ request });
  }

  let supabaseResponse = Response.next({ request });
  const supabase = createServerClient<Database>(publicEnv.url, publicEnv.publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = Response.next({ request });
        cookiesToSet.forEach(({ name, options, value }) => supabaseResponse.cookies.set(name, value, options));
      },
    },
  });

  await supabase.auth.getClaims();
  return supabaseResponse;
}
