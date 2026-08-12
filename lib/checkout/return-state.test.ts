import { describe, expect, it } from "vitest";

import { getCheckoutSuccessMessage } from "./return-state";

describe("Checkout 成功返回", () => {
  it("把已付款及交付中的订单映射为付款成功", () => {
    expect(getCheckoutSuccessMessage("paid", "zh")).toEqual({
      detail: "订单已确认。",
      title: "付款成功",
    });
    expect(getCheckoutSuccessMessage("delivery_pending", "en")).toEqual({
      detail: "Your order has been confirmed.",
      title: "Payment successful",
    });
  });

  it("把待确认和失败订单映射为对应状态", () => {
    expect(getCheckoutSuccessMessage("checkout_created", "zh").title).toBe("正在确认订单");
    expect(getCheckoutSuccessMessage("failed", "zh").title).toBe("付款未完成");
  });

  it("把没有对应订单的 Session 显示为安全错误", () => {
    expect(getCheckoutSuccessMessage("not_found", "zh")).toEqual({
      detail: "未找到对应订单，请返回产品目录后重试。",
      title: "无法找到订单",
    });
  });
});
