import "server-only";

import { createOrderRepository } from "../orders/server-repository";
import { createHostedCheckoutSession } from "../stripe/server";
import { startCheckout } from "./service";

function getStripeMode(value: string | undefined) {
  if (!value) return "missing";
  if (value.startsWith("sk_test_")) return "test";
  if (value.startsWith("sk_live_")) return "live";
  return "invalid";
}

function getSupabaseSecretKeyFormat(value: string | undefined) {
  if (!value) return "missing";
  return value.startsWith("sb_secret_") ? "sb_secret" : "unexpected";
}

function getSafeErrorDetails(error: unknown, category: "supabase" | "stripe" | "internal") {
  if (!error || typeof error !== "object") return { category };

  const candidate = error as Record<string, unknown>;
  const type = typeof candidate.type === "string" ? candidate.type : undefined;
  const code = typeof candidate.code === "string" ? candidate.code : undefined;
  const status = typeof candidate.statusCode === "number"
    ? candidate.statusCode
    : typeof candidate.status === "number"
      ? candidate.status
      : undefined;

  return {
    category,
    ...(type ? { type } : {}),
    ...(code ? { code } : {}),
    ...(typeof status === "number" ? { status } : {}),
  };
}

function logCheckoutFailure(stage: string, error: unknown, category: "supabase" | "stripe" | "internal") {
  console.error("checkout_diagnostic", { stage, ...getSafeErrorDetails(error, category) });
}

function getOriginHost(origin: string) {
  try {
    return new URL(origin).host;
  } catch {
    return "invalid";
  }
}

function createPublicReference() {
  return `ord_${crypto.randomUUID().replaceAll("-", "")}`;
}

export function startServerCheckout(request: Parameters<typeof startCheckout>[0], origin: string) {
  console.error("checkout_diagnostic", {
    stage: "request_start",
    originHost: getOriginHost(origin),
    stripeMode: getStripeMode(process.env.STRIPE_SECRET_KEY?.trim()),
    supabaseUrlPresent: Boolean(process.env.SUPABASE_URL?.trim()),
    supabaseSecretKeyPresent: Boolean(process.env.SUPABASE_SECRET_KEY?.trim()),
    supabaseSecretKeyFormat: getSupabaseSecretKeyFormat(process.env.SUPABASE_SECRET_KEY?.trim()),
  });

  let repository: ReturnType<typeof createOrderRepository>;
  try {
    repository = createOrderRepository();
  } catch (error) {
    logCheckoutFailure("supabase_repository_init_failure", error, "supabase");
    throw error;
  }

  return startCheckout(request, origin, {
    createOrder: async (draft) => {
      console.error("checkout_diagnostic", { stage: "supabase_order_create_start" });
      try {
        const order = await repository.create(draft);
        console.error("checkout_diagnostic", { stage: "supabase_order_create_success", status: order.status });
        return order;
      } catch (error) {
        logCheckoutFailure("supabase_order_create_failure", error, "supabase");
        throw error;
      }
    },
    createPublicReference,
    createStripeSession: async (input) => {
      console.error("checkout_diagnostic", { stage: "stripe_session_create_start", mode: input.mode });
      try {
        const session = await createHostedCheckoutSession(input);
        console.error("checkout_diagnostic", { stage: "stripe_session_create_success", hasUrl: Boolean(session.url) });
        return session;
      } catch (error) {
        logCheckoutFailure("stripe_session_create_failure", error, "stripe");
        throw error;
      }
    },
    attachCheckoutSession: async (orderId, sessionId) => {
      console.error("checkout_diagnostic", { stage: "supabase_session_attach_start" });
      try {
        const result = await repository.attachCheckoutSession(orderId, sessionId);
        console.error("checkout_diagnostic", { stage: "supabase_session_attach_success" });
        return result;
      } catch (error) {
        logCheckoutFailure("supabase_session_attach_failure", error, "supabase");
        throw error;
      }
    },
    updateOrderStatus: async (orderId, currentStatus, nextStatus) => {
      console.error("checkout_diagnostic", { stage: "supabase_status_transition_start", from: currentStatus, to: nextStatus });
      try {
        const result = await repository.updateStatus(orderId, currentStatus, nextStatus);
        console.error("checkout_diagnostic", { stage: "supabase_status_transition_success", to: nextStatus });
        return result;
      } catch (error) {
        logCheckoutFailure("supabase_status_transition_failure", error, "supabase");
        throw error;
      }
    },
  });
}
