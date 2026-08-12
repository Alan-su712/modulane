import type { NextRequest } from "next/server";

import { updateSession } from "./lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/en/admin/:path*",
    "/zh/admin/:path*",
    "/en/demo-admin",
    "/zh/demo-admin",
    "/api/admin/:path*",
  ],
};
