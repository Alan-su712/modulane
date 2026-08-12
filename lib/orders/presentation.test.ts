import { describe, expect, it } from "vitest";

import { formatOrderAmount, formatOrderDate, getOrderStatusLabel } from "./presentation";

describe("订单展示映射", () => {
  it("为全部订单状态提供自然的中英文映射", () => {
    expect(getOrderStatusLabel("pending", "zh")).toBe("待处理");
    expect(getOrderStatusLabel("checkout_created", "en")).toBe("Checkout started");
    expect(getOrderStatusLabel("paid", "zh")).toBe("已付款");
    expect(getOrderStatusLabel("delivery_pending", "en")).toBe("Delivery pending");
    expect(getOrderStatusLabel("delivered", "zh")).toBe("已交付");
    expect(getOrderStatusLabel("failed", "en")).toBe("Failed");
    expect(getOrderStatusLabel("cancelled", "zh")).toBe("已取消");
  });

  it("按订单币种和页面语言格式化金额与创建时间", () => {
    expect(formatOrderAmount(24900, "USD", "en")).toBe("US$249.00");
    expect(formatOrderAmount(24900, "USD", "zh")).toBe("US$249.00");
    expect(formatOrderDate("2026-08-12T00:00:00.000Z", "en")).toBe("Aug 12, 2026");
    expect(formatOrderDate("2026-08-12T00:00:00.000Z", "zh")).toBe("2026年8月12日");
  });
});
