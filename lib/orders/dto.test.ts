import { describe, expect, it } from "vitest";

import { toAdminOrderDto, toCustomerOrderDto } from "./dto";

const record = {
  confirmation_email_id: "msg_private_123",
  created_at: "2026-08-12T00:00:00.000Z",
  currency: "USD",
  customer_email: "buyer@example.test",
  id: "uuid_private_123",
    items: [{ display_name: "Modulane All-Access Bundle", line_total_amount: 24900, quantity: 1 }],
  public_reference: "ord_public_1234567890",
  status: "paid" as const,
  stripe_checkout_session_id: "cs_private_123",
  total_amount: 24900,
};

describe("订单 DTO 边界", () => {
  it("客户 DTO 只返回订单状态页需要的公开字段", () => {
    const dto = toCustomerOrderDto(record);

    expect(dto).toEqual({
      createdAt: "2026-08-12T00:00:00.000Z",
      currency: "USD",
      items: [{ amount: 24900, displayName: "Modulane All-Access Bundle", quantity: 1 }],
      publicReference: "ord_public_1234567890",
      status: "paid",
      totalAmount: 24900,
    });
    expect(dto).not.toHaveProperty("id");
    expect(dto).not.toHaveProperty("customer_email");
    expect(dto).not.toHaveProperty("stripe_checkout_session_id");
    expect(dto).not.toHaveProperty("confirmation_email_id");
  });

  it("Admin DTO 使用公开编号和掩码客户信息，不返回内部身份或 provider 字段", () => {
    const dto = toAdminOrderDto(record);

    expect(dto).toMatchObject({
      customer: "b***@example.test",
      publicReference: "ord_public_1234567890",
      totalAmount: 24900,
    });
    expect(dto).not.toHaveProperty("id");
    expect(dto).not.toHaveProperty("customer_email");
    expect(dto).not.toHaveProperty("stripe_checkout_session_id");
    expect(dto).not.toHaveProperty("confirmation_email_id");
  });

  it("按稳定商品键把历史中文快照映射为当前语言公开名称", () => {
    const legacyRecord = {
      ...record,
      items: [{ product_key: "all-access-bundle", display_name: "计划通", line_total_amount: 24900, quantity: 1 }],
    };

    expect(toCustomerOrderDto(legacyRecord, "en").items[0]?.displayName).toBe("Modulane All-Access Bundle");
    expect(toCustomerOrderDto(legacyRecord, "zh").items[0]?.displayName).toBe("计划通");
  });

  it("没有稳定键但命中已知快照别名时仍按当前语言映射", () => {
    const legacyRecord = {
      ...record,
      items: [{ display_name: "SaaS 发布套件", line_total_amount: 5900, quantity: 1 }],
    };

    expect(toCustomerOrderDto(legacyRecord, "en").items[0]?.displayName).toBe("SaaS Launch Kit");
  });
});
