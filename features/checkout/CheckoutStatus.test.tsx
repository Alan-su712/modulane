import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CheckoutStatus } from "./CheckoutStatus";

describe("Checkout 成功页状态", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("首次读取到 paid 时立即显示中文付款成功且不轮询", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<CheckoutStatus initialStatus="paid" locale="zh" sessionId="cs_test_paid" />);

    expect(screen.getByRole("heading", { name: "付款成功" })).toBeInTheDocument();
    expect(screen.getByText("订单已确认。")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("待确认订单在只读轮询返回 paid 后显示成功并停止轮询", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ status: "paid" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    render(<CheckoutStatus initialStatus="checkout_created" locale="zh" sessionId="cs_test_pending" />);
    expect(screen.getByRole("heading", { name: "正在确认订单" })).toBeInTheDocument();

    await act(async () => { await vi.advanceTimersByTimeAsync(1500); });
    expect(screen.getByRole("heading", { name: "付款成功" })).toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(15000); });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("shows meaningful confirmation stages instead of waiting indefinitely", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ status: "checkout_created", public_reference: "ord_public_1234567890" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    render(<CheckoutStatus initialStatus="checkout_created" locale="en" publicReference="ord_public_1234567890" sessionId="cs_test_delayed" />);
    expect(screen.getByRole("heading", { name: "Confirming your order" })).toBeInTheDocument();

    await act(async () => { await vi.advanceTimersByTimeAsync(10000); });
    expect(screen.getByRole("heading", { name: "Payment confirmation is still processing" })).toBeInTheDocument();

    await act(async () => { await vi.advanceTimersByTimeAsync(20000); });
    expect(screen.getByRole("heading", { name: "Payment confirmation is taking longer than expected" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Check order status" })).toHaveAttribute("href", "/en/orders/ord_public_1234567890");
    expect(screen.getByRole("link", { name: /Track another order/ })).toHaveAttribute("href", "/en/orders");
  });
  it("找不到 Session 时显示明确错误", () => {
    render(<CheckoutStatus initialStatus="not_found" locale="zh" sessionId="cs_test_missing" />);

    expect(screen.getByRole("heading", { name: "无法找到订单" })).toBeInTheDocument();
  });

  it("有公开订单编号时提供 Order Status 链接", () => {
    render(<CheckoutStatus initialStatus="paid" locale="en" publicReference="ord_public_1234567890" />);

    expect(screen.getByRole("link", { name: "View order" })).toHaveAttribute("href", "/en/orders/ord_public_1234567890");
    expect(screen.getByRole("link", { name: "Browse products" })).toHaveAttribute("href", "/en/products");
  });

  it("轮询拿到公开订单编号后提供 Order Status 链接", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ public_reference: "ord_public_1234567890", status: "paid" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    render(<CheckoutStatus initialStatus="checkout_created" locale="zh" sessionId="cs_test_pending" />);
    await act(async () => { await vi.advanceTimersByTimeAsync(1500); });

    expect(screen.getByRole("link", { name: "查看订单" })).toHaveAttribute("href", "/zh/orders/ord_public_1234567890");
  });
});
