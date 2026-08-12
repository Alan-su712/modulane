import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buildOrderDraft } from "./domain";
import { OrderRepository } from "./repository";
import { mapDraftToCreateOrderArgs } from "./repository-mapping";

describe("订单仓储映射", () => {
  it("把订单草稿映射为原子创建函数的数据库参数", () => {
    const draft = buildOrderDraft({
      customerEmail: "customer@example.test",
      items: [{ productKey: "all-access-bundle", quantity: 1 }],
      locale: "en",
      publicReference: "ord_test_004",
    });

    expect(mapDraftToCreateOrderArgs(draft)).toEqual({
      p_currency: "USD",
      p_customer_email: "customer@example.test",
      p_items: [{
        display_name: "Modulane Pass",
        line_total_amount: 24900,
        product_key: "all-access-bundle",
        quantity: 1,
        unit_amount: 24900,
      }],
      p_locale: "en",
      p_public_reference: "ord_test_004",
      p_status: "pending",
      p_subtotal_amount: 24900,
      p_total_amount: 24900,
    });
  });
});

describe("订单确认邮件持久化", () => {
  const order = {
    confirmation_email_id: null,
    confirmation_email_sent_at: null,
    created_at: "2026-08-12T00:00:00.000Z",
    currency: "USD",
    customer_email: "buyer@example.test",
    id: "order_123",
    locale: "en",
    public_reference: "ord_test_005",
    status: "paid" as const,
    stripe_checkout_session_id: "cs_test_123",
    subtotal_amount: 24900,
    total_amount: 24900,
    updated_at: "2026-08-12T00:00:00.000Z",
  };
  const item = {
    created_at: "2026-08-12T00:00:00.000Z",
    display_name: "Modulane Pass",
    id: "item_123",
    line_total_amount: 24900,
    order_id: "order_123",
    product_key: "all-access-bundle",
    quantity: 1,
    unit_amount: 24900,
  };

  function createClient() {
    const orderQuery = {
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({ data: order, error: null })),
    };
    const itemQuery = {
      eq: vi.fn().mockReturnThis(),
      order: vi.fn(async () => ({ data: [item], error: null })),
    };
    const updateQuery = {
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({ data: { ...order, confirmation_email_id: "msg_123", confirmation_email_sent_at: "2026-08-12T01:00:00.000Z" }, error: null })),
    };
    const orderSelect = vi.fn(() => orderQuery);
    const itemSelect = vi.fn(() => itemQuery);
    const update = vi.fn(() => updateQuery);
    return {
      client: {
        from: vi.fn((table: string) => table === "orders" ? { select: orderSelect, update } : { select: itemSelect }),
        },
      itemQuery,
      update,
      updateQuery,
    };
  }

  it("读取订单和按时间排序的商品快照", async () => {
    const { client, itemQuery } = createClient();
    const repository = new OrderRepository(client as never);

    await expect(repository.findConfirmationOrder("order_123")).resolves.toEqual({ ...order, items: [item] });
    expect(itemQuery.order).toHaveBeenCalledWith("created_at", { ascending: true });
  });

  it("只在发送标记为空时保存 Resend message id 和时间", async () => {
    const { client, updateQuery, update } = createClient();
    const repository = new OrderRepository(client as never);

    await expect(repository.markConfirmationEmailSent("order_123", "msg_123", "2026-08-12T01:00:00.000Z")).resolves.toBe("saved");
    expect(update).toHaveBeenCalledWith({
      confirmation_email_id: "msg_123",
      confirmation_email_sent_at: "2026-08-12T01:00:00.000Z",
    });
    expect(updateQuery.is).toHaveBeenCalledWith("confirmation_email_sent_at", null);
  });
});
