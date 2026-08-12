import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CartProvider, useCart } from "./CartProvider";

function Harness() {
  const { add, feedback, items } = useCart();
  return <><button onClick={() => add("metric-dashboard")} type="button">Add metric</button><output data-testid="cart-count">{items.length}</output><output data-testid="cart-feedback">{feedback?.kind ?? "none"}</output></>;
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
});
