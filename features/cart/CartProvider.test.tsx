import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CartProvider, useCart } from "./CartProvider";

function Harness() {
  const { add, feedback, items } = useCart();
  return <><button onClick={() => add("metric-dashboard")} type="button">Add metric</button><output data-testid="cart-count">{items.length}</output><output data-testid="cart-feedback">{feedback?.kind ?? "none"}</output></>;
}

function BundleHarness() {
  const { add, feedback, items, switchToBundle, total } = useCart();
  const products = ["saas-launch-kit", "metric-dashboard", "ai-startup-kit", "developer-tool-kit", "fintech-launch", "admin-workspace"] as const;
  return <>
    {products.map((slug) => <button key={slug} onClick={() => add(slug)} type="button">Add {slug}</button>)}
    <button onClick={switchToBundle} type="button">Switch bundle</button>
    <output data-testid="cart-count">{items.length}</output>
    <output data-testid="bundle-items">{items.join(",")}</output>
    <output data-testid="bundle-total">{total}</output>
    <output data-testid="bundle-feedback">{feedback?.kind ?? "none"}</output>
  </>;
}

function RecommendedHarness() {
  const { addRecommendedProducts, feedback, items } = useCart();
  return <><button onClick={() => addRecommendedProducts(["metric-dashboard", "admin-workspace", "metric-dashboard"])} type="button">Add recommended</button><output data-testid="recommended-items">{items.join(",")}</output><output data-testid="recommended-feedback">{feedback?.kind ?? "none"}</output></>;
}

function HydrationHarness() {
  const { items, total } = useCart();
  return <><output data-testid="hydrated-items">{items.join(",")}</output><output data-testid="hydrated-total">{total}</output></>;
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("CartProvider 重复加购", () => {
  it("快速重复点击仍保持一个商品并产生最新重复反馈", async () => {
    render(<CartProvider><Harness /></CartProvider>);
    await waitFor(() => expect(screen.getByTestId("cart-count")).toHaveTextContent("0"));

    const add = screen.getByRole("button", { name: "Add metric" });
    for (let index = 0; index < 5; index += 1) fireEvent.click(add);

    await waitFor(() => expect(screen.getByTestId("cart-count")).toHaveTextContent("1"));
    expect(screen.getByTestId("cart-feedback")).toHaveTextContent("already-in-cart");
  });

  it("切换计划通只产生一个最终购物车状态并持久化 Bundle", async () => {
    render(<CartProvider><BundleHarness /></CartProvider>);
    await waitFor(() => expect(screen.getByTestId("cart-count")).toHaveTextContent("0"));

    for (const slug of ["saas-launch-kit", "metric-dashboard", "ai-startup-kit", "developer-tool-kit", "fintech-launch", "admin-workspace"]) {
      fireEvent.click(screen.getByRole("button", { name: `Add ${slug}` }));
    }

    fireEvent.click(screen.getByRole("button", { name: "Switch bundle" }));

    await waitFor(() => expect(screen.getByTestId("bundle-items")).toHaveTextContent("all-access-bundle"));
    expect(screen.getByTestId("bundle-items")).toHaveTextContent(/^all-access-bundle$/);
    expect(screen.getByTestId("bundle-total")).toHaveTextContent("249");
    expect(screen.getByTestId("bundle-feedback")).toHaveTextContent("bundle-switched");
    expect(window.localStorage.getItem("modulane-cart")).toContain("all-access-bundle");

    cleanup();
    render(<CartProvider><HydrationHarness /></CartProvider>);
    await waitFor(() => expect(screen.getByTestId("hydrated-items")).toHaveTextContent("all-access-bundle"));
    expect(screen.getByTestId("hydrated-total")).toHaveTextContent("249");
  });

  it("批量推荐只 dispatch 一次最终状态并去重持久化", async () => {
    render(<CartProvider><RecommendedHarness /></CartProvider>);
    await waitFor(() => expect(screen.getByTestId("recommended-items")).toHaveTextContent(/^$/));

    fireEvent.click(screen.getByRole("button", { name: "Add recommended" }));

    await waitFor(() => expect(screen.getByTestId("recommended-items")).toHaveTextContent("metric-dashboard,admin-workspace"));
    expect(screen.getByTestId("recommended-feedback")).toHaveTextContent("recommended-added");
    expect(JSON.parse(window.localStorage.getItem("modulane-cart") ?? "{}")).toEqual({ version: 1, items: ["metric-dashboard", "admin-workspace"] });
  });
});
