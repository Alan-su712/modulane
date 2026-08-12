import { describe, expect, it } from "vitest";

import { buildOrderConfirmationEmail, formatOrderAmount, type OrderConfirmationSnapshot } from "./confirmation";

const baseOrder: OrderConfirmationSnapshot = {
  confirmation_email_id: null,
  confirmation_email_sent_at: null,
  created_at: "2026-08-12T00:00:00.000Z",
  currency: "USD",
  customer_email: "buyer@example.test",
  id: "order-internal-uuid",
  items: [{
    created_at: "2026-08-12T00:00:00.000Z",
    display_name: "计划通",
    id: "item-internal-uuid",
    line_total_amount: 20700,
    order_id: "order-internal-uuid",
    product_key: "all-access-bundle",
    quantity: 1,
    unit_amount: 20700,
  }],
  locale: "zh",
  public_reference: "ord_phase2c_001",
  status: "paid",
  stripe_checkout_session_id: "cs_test_private_value",
  subtotal_amount: 20700,
  total_amount: 20700,
  updated_at: "2026-08-12T00:00:00.000Z",
};

describe("订单确认邮件内容", () => {
  it("按最小单位金额格式化美元", () => {
    expect(formatOrderAmount(20700, "USD", "zh")).toBe("US$207.00");
  });

  it("生成中文 HTML、纯文本和稳定幂等键", () => {
    const message = buildOrderConfirmationEmail(baseOrder);

    expect(message).toMatchObject({
      idempotencyKey: "order-confirmation/order-internal-uuid",
      subject: "Modulane 订单已确认 · ord_phase2c_001",
      to: ["buyer@example.test"],
    });
    expect(message.html).toContain("付款成功");
    expect(message.html).toContain("计划通");
    expect(message.text).toContain("订单编号：ord_phase2c_001");
    expect(message.text).toContain("US$207.00");
    expect(`${message.html}\n${message.text}`).not.toContain("cs_test_private_value");
    expect(`${message.html}\n${message.text}`).not.toContain("all-access-bundle");
    expect(`${message.html}\n${message.text}`).not.toContain("order-internal-uuid");
  });

  it("生成自然的英文确认内容", () => {
    const message = buildOrderConfirmationEmail({
      ...baseOrder,
      items: [{ ...baseOrder.items[0], display_name: "Modulane All-Access Bundle" }],
      locale: "en",
      public_reference: "ord_phase2c_002",
    });

    expect(message.subject).toBe("Your Modulane order is confirmed · ord_phase2c_002");
    expect(message.html).toContain("Payment successful");
    expect(message.text).toContain("Your order has been confirmed.");
    expect(message.text).toContain("Order");
    expect(message.text).toContain("Items");
    expect(message.text).toContain("Quantity");
    expect(message.text).toContain("Price");
    expect(message.text).toContain("Total");
  });
});
