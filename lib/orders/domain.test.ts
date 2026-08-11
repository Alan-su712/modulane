import { describe, expect, it } from "vitest";

import { assertOrderStatusTransition, buildOrderDraft, type OrderStatus } from "./domain";

describe("订单领域", () => {
  it("从目录为计划通创建稳定键与本地化快照", () => {
    const order = buildOrderDraft({
      customerEmail: "customer@example.test",
      items: [{ productKey: "all-access-bundle", quantity: 1 }],
      locale: "zh",
      publicReference: "ord_test_001",
    });

    expect(order.items).toEqual([{
      displayName: "计划通",
      lineTotalAmount: 24900,
      productKey: "all-access-bundle",
      quantity: 1,
      unitAmount: 24900,
    }]);
    expect(order.subtotalAmount).toBe(24900);
    expect(order.totalAmount).toBe(24900);
  });

  it("只允许定义的订单状态流转", () => {
    const currentStatus: OrderStatus = "pending";

    expect(assertOrderStatusTransition(currentStatus, "checkout_created")).toBeUndefined();
  });

  it("拒绝不合法的订单状态流转", () => {
    expect(() => assertOrderStatusTransition("pending", "delivered")).toThrow("不允许");
  });

  it("拒绝空订单与无效数量", () => {
    expect(() => buildOrderDraft({ customerEmail: "customer@example.test", items: [], locale: "en", publicReference: "ord_test_002" })).toThrow("至少");
    expect(() => buildOrderDraft({ customerEmail: "customer@example.test", items: [{ productKey: "metric-dashboard", quantity: 0 }], locale: "en", publicReference: "ord_test_003" })).toThrow("数量");
  });
});
