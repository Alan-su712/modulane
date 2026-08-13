import { NextResponse } from "next/server";

import { checkAdvisorRateLimit } from "../../../../lib/ai/advisor-rate-limit";
import { parseAdvisorRequest } from "../../../../lib/ai/product-advisor-contract";
import { AdvisorUnavailableError, runProductAdvisor } from "../../../../lib/ai/product-advisor-server";

export const runtime = "nodejs";
export const maxDuration = 15;

function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

function unavailableResponse() {
  return NextResponse.json({ error: "advisor_unavailable" }, { status: 503 });
}

export async function POST(request: Request) {
  const rateLimit = checkAdvisorRateLimit(getClientIdentifier(request));
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const parsed = parseAdvisorRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: "invalid_request", fields: parsed.fieldErrors }, { status: 400 });
  }

  try {
    const result = await runProductAdvisor(parsed.value);
    return NextResponse.json(result);
  } catch (error) {
    if (process.env.NODE_ENV === "development" && error instanceof AdvisorUnavailableError && error.diagnostic) {
      console.error("[P4A] DeepSeek diagnostic", error.diagnostic);
    }
    return unavailableResponse();
  }
}
