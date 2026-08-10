import { describe, expect, it } from "vitest";

import { filterOrders, sortOrders } from "./orders";

describe("演示订单", () => {
  it("按关键词与状态筛选只读订单", () => {
    const result = filterOrders("lumen", "paid");

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe("ORD-1042");
  });

  it("能按金额由高到低排序", () => {
    expect(sortOrders("amount-desc")[0]?.total).toBe(249);
  });
});
