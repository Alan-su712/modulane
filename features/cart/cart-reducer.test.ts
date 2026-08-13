import { describe, expect, it } from "vitest";

import { products } from "../../lib/catalog/products";
import { cartReducer, initialCartState } from "./cart-reducer";

const individualSlugs = products.filter((product) => product.kind === "single").map((product) => product.slug);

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

  it("重复加入已有单品时保留去重规则但发出新的重复反馈", () => {
    const added = cartReducer(initialCartState, { type: "add", slug: "metric-dashboard" });
    const repeated = cartReducer(added, { type: "add", slug: "metric-dashboard" });

    expect(repeated.items).toEqual(["metric-dashboard"]);
    expect(repeated.feedback).toEqual({ kind: "already-in-cart", slug: "metric-dashboard" });
    expect(repeated.undoItems).toBeNull();
  });

  it("重复加入计划通时不改变购物车并发出重复反馈", () => {
    const added = cartReducer(initialCartState, { type: "add", slug: "all-access-bundle" });
    const repeated = cartReducer(added, { type: "add", slug: "all-access-bundle" });

    expect(repeated.items).toEqual(["all-access-bundle"]);
    expect(repeated.feedback).toEqual({ kind: "already-in-cart", slug: "all-access-bundle" });
    expect(repeated.undoItems).toBeNull();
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

  it("用单一 action 原子切换六个单品为计划通", () => {
    const fullSet = individualSlugs.reduce((state, slug) => cartReducer(state, { type: "add", slug }), initialCartState);
    const switched = cartReducer(fullSet, { type: "switch-to-bundle" });

    expect(switched.items).toEqual(["all-access-bundle"]);
    expect(switched.feedback).toEqual({ kind: "bundle-switched", previousItems: individualSlugs });
    expect(switched.undoItems).toEqual(individualSlugs);
  });

  it("用单一 action 原子加入推荐产品并只产生一次反馈", () => {
    const next = cartReducer(initialCartState, {
      type: "add-recommended-products",
      slugs: ["metric-dashboard", "admin-workspace", "metric-dashboard"],
    });

    expect(next.items).toEqual(["metric-dashboard", "admin-workspace"]);
    expect(next.feedback).toEqual({ kind: "recommended-added", slugs: ["metric-dashboard", "admin-workspace"] });
    expect(next.undoItems).toEqual([]);
  });

  it("批量推荐只加入购物车中尚不存在的单品", () => {
    const existing = cartReducer(initialCartState, { type: "add", slug: "metric-dashboard" });
    const next = cartReducer(existing, {
      type: "add-recommended-products",
      slugs: ["metric-dashboard", "admin-workspace"],
    });

    expect(next.items).toEqual(["metric-dashboard", "admin-workspace"]);
    expect(next.feedback).toEqual({ kind: "recommended-added", slugs: ["admin-workspace"] });
    expect(next.undoItems).toEqual(["metric-dashboard"]);
  });

  it("已有计划通时不删除或替换购物车，只保留已包含提示", () => {
    const withBundle = cartReducer(initialCartState, { type: "add", slug: "all-access-bundle" });
    const next = cartReducer(withBundle, {
      type: "add-recommended-products",
      slugs: ["metric-dashboard", "admin-workspace"],
    });

    expect(next.items).toEqual(["all-access-bundle"]);
    expect(next.notice).toBe("included-in-all-access");
    expect(next.feedback).toEqual({ kind: "included-in-all-access", slug: "metric-dashboard" });
  });
});
