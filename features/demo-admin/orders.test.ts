import { describe, expect, it } from "vitest";

import { filterOrders, sortOrders, type AdminOrder } from "./orders";

const orders: AdminOrder[] = [
  {
    createdAt: "2026-08-12T00:00:00.000Z",
    currency: "USD",
    customer: "b***@example.test",
    items: [{ amount: 24900, displayName: "Modulane All-Access Bundle", quantity: 1 }],
    publicReference: "ord_paid_1234567890",
    status: "paid",
    totalAmount: 24900,
  },
  {
    createdAt: "2026-08-10T00:00:00.000Z",
    currency: "USD",
    customer: "a***@example.test",
    items: [{ amount: 7900, displayName: "Metric Dashboard", quantity: 1 }],
    publicReference: "ord_checkout_123456",
    status: "checkout_created",
    totalAmount: 7900,
  },
];

describe("真实 Admin 订单结构", () => {
  it("按公开编号、掩码客户、商品和真实状态筛选", () => {
    expect(filterOrders(orders, "ord_paid", "all")).toEqual([orders[0]]);
    expect(filterOrders(orders, "Metric Dashboard", "all")).toEqual([orders[1]]);
    expect(filterOrders(orders, "", "checkout_created")).toEqual([orders[1]]);
  });

  it("按创建时间和金额排序真实订单", () => {
    expect(sortOrders(orders, "date-desc").map((order) => order.publicReference)).toEqual(["ord_paid_1234567890", "ord_checkout_123456"]);
    expect(sortOrders(orders, "amount-desc").map((order) => order.publicReference)).toEqual(["ord_paid_1234567890", "ord_checkout_123456"]);
  });
});
