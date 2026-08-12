import { describe, expect, it } from "vitest";

import { getCheckoutSuccessMessage } from "./return-state";

describe("Checkout 成功返回", () => {
  it("即使 Session 已付款也只展示确认提示，不改变订单状态", () => {
    expect(getCheckoutSuccessMessage("paid", "zh")).toEqual({
      detail: "付款已收到，订单正在确认中。",
      title: "正在确认订单",
    });
  });
});
