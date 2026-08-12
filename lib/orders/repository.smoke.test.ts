import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const runSmokeTest = process.env.SUPABASE_SMOKE_TEST === "1";
const reference = `smoke_${Date.now()}_orders`;

describe.runIf(runSmokeTest)("真实 Supabase 订单仓储", () => {
  let orderId: string;

  beforeAll(async () => {
    const [{ createOrderRepository }, { buildOrderDraft }, { createServerSupabaseClient }] = await Promise.all([
      import("./server-repository"),
      import("./domain"),
      import("../supabase/server"),
    ]);
    const repository = createOrderRepository();
    const created = await repository.create(buildOrderDraft({
      customerEmail: "supabase-smoke@example.test",
      items: [{ productKey: "all-access-bundle", quantity: 1 }],
      locale: "zh",
      publicReference: reference,
    }));

    orderId = created.id;
    expect(created.status).toBe("pending");
    expect(created.public_reference).toBe(reference);

    const found = await repository.findByPublicReference(reference);
    expect(found?.id).toBe(orderId);

    const updated = await repository.updateStatus(orderId, "pending", "checkout_created");
    expect(updated.status).toBe("checkout_created");

    await expect(Promise.resolve().then(() => repository.updateStatus(orderId, "checkout_created", "delivered"))).rejects.toThrow("不允许");

    const { data: items, error } = await createServerSupabaseClient().from("order_items").select("product_key, display_name, unit_amount, line_total_amount").eq("order_id", orderId);
    if (error) throw error;
    expect(items).toEqual([{
      display_name: "计划通",
      line_total_amount: 24900,
      product_key: "all-access-bundle",
      unit_amount: 24900,
    }]);
  });

  afterAll(async () => {
    if (!orderId) return;
    const { createServerSupabaseClient } = await import("../supabase/server");
    const { error } = await createServerSupabaseClient().from("orders").delete().eq("id", orderId);
    if (error) throw error;
  });

  it("完成并清理服务端订单仓储验证", () => {
    expect(orderId).toBeTruthy();
  });
});
