import { describe, expect, it } from "vitest";

import { canReadDemoAdminOrders } from "./admin-access";

describe("Demo Admin 访问边界", () => {
  it("开发环境允许服务端读取 Sandbox 订单", () => {
    expect(canReadDemoAdminOrders({ NODE_ENV: "development" })).toBe(true);
  });

  it("生产环境默认关闭真实订单查询", () => {
    expect(canReadDemoAdminOrders({ NODE_ENV: "production" })).toBe(false);
  });
});
