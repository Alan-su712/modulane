import { describe, expect, it } from "vitest";

import { buildOrderDraft } from "./domain";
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
