import { describe, expect, it } from "vitest";

import { cartReducer, initialCartState } from "./cart-reducer";

describe("购物车规则", () => {
  it("加入全套组合时移除已选单品", () => {
    const withSingle = cartReducer(initialCartState, { type: "add", slug: "metric-dashboard" });
    const withBundle = cartReducer(withSingle, { type: "add", slug: "all-access-bundle" });

    expect(withBundle.items).toEqual(["all-access-bundle"]);
    expect(withBundle.feedback).toEqual({ kind: "bundle-replaced", previousItems: ["metric-dashboard"] });
  });

  it("已有全套组合时阻止重复加入其中的单品", () => {
    const withBundle = cartReducer(initialCartState, { type: "add", slug: "all-access-bundle" });
    const next = cartReducer(withBundle, { type: "add", slug: "admin-workspace" });

    expect(next.items).toEqual(["all-access-bundle"]);
    expect(next.notice).toBe("included-in-all-access");
  });

  it("删除商品后重新计算购物车内容", () => {
    const state = cartReducer(initialCartState, { type: "add", slug: "saas-launch-kit" });

    expect(cartReducer(state, { type: "remove", slug: "saas-launch-kit" }).items).toEqual([]);
  });

  it("可撤销最近一次加入购物车的操作", () => {
    const added = cartReducer(initialCartState, { type: "add", slug: "saas-launch-kit" });
    const undone = cartReducer(added, { type: "undo" } as never);

    expect(undone.items).toEqual([]);
  });
});
