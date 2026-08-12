import { afterAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createOrderRepository } from "../orders/server-repository";
import { createServerSupabaseClient } from "../supabase/server";
import { createHostedCheckoutSession, createStripeClient } from "../stripe/server";
import { startCheckout } from "./service";

const enabled = process.env.STRIPE_CHECKOUT_SMOKE_TEST === "1";
const runSmoke = enabled ? describe : describe.skip;

runSmoke("Stripe Sandbox Checkout smoke", () => {
  let orderId: string | undefined;
  let sessionId: string | undefined;

  afterAll(async () => {
    const cleanupErrors: unknown[] = [];

    if (sessionId) {
      try {
        await createStripeClient().checkout.sessions.expire(sessionId);
      } catch (error) {
        cleanupErrors.push(error);
      }
    }
    if (orderId) {
      const { error } = await createServerSupabaseClient().from("orders").delete().eq("id", orderId);
      if (error) cleanupErrors.push(error);
    }
    if (cleanupErrors.length) throw new AggregateError(cleanupErrors, "未能清理 Stripe Checkout smoke 测试数据。");
  });

  it("创建托管结算、验证订单映射，并清理测试订单", async () => {
    const repository = createOrderRepository();
    const publicReference = `smoke_${crypto.randomUUID().replaceAll("-", "")}`;

    const result = await startCheckout({
      customerEmail: "stripe-smoke@example.test",
      items: [{ productKey: "all-access-bundle", quantity: 1 }],
      locale: "zh",
    }, "https://modulane.example", {
      createOrder: async (draft) => {
        const order = await repository.create(draft);
        orderId = order.id;
        return order;
      },
      createPublicReference: () => publicReference,
      createStripeSession: async (input) => {
        const session = await createHostedCheckoutSession(input);
        sessionId = session.id;
        return session;
      },
      attachCheckoutSession: (id, session) => repository.attachCheckoutSession(id, session),
      updateOrderStatus: (id, current, next) => repository.updateStatus(id, current, next),
    });

    expect(result.url).toContain("https://checkout.stripe.com/");
    const order = await repository.findByPublicReference(publicReference);
    expect(order).toMatchObject({ id: orderId, status: "checkout_created", stripe_checkout_session_id: sessionId, total_amount: 24900, currency: "USD" });

    const { data: items, error } = await createServerSupabaseClient().from("order_items").select().eq("order_id", orderId!);
    expect(error).toBeNull();
    expect(items).toEqual([expect.objectContaining({ product_key: "all-access-bundle", display_name: "计划通", unit_amount: 24900, line_total_amount: 24900, quantity: 1 })]);

    const session = await createStripeClient().checkout.sessions.retrieve(sessionId!, { expand: ["line_items"] });
    expect(session).toMatchObject({
      client_reference_id: publicReference,
      currency: "usd",
      metadata: { order_id: orderId, public_order_reference: publicReference },
      mode: "payment",
      payment_status: "unpaid",
    });
    expect(session.line_items?.data).toEqual([expect.objectContaining({ amount_subtotal: 24900, amount_total: 24900, currency: "usd", quantity: 1 })]);
  });
});
