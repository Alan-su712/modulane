import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CartToast } from "./CartToast";

describe("购物车反馈提示", () => {
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it("展示加入反馈，并提供查看购物车和撤销操作", () => {
    const onOpenCart = vi.fn();
    const onUndo = vi.fn();

    render(<CartToast feedback={{ kind: "added", slug: "metric-dashboard" }} locale="en" onClose={vi.fn()} onOpenCart={onOpenCart} onUndo={onUndo} />);

    expect(screen.getByRole("status")).toHaveTextContent("Metric Dashboard added to cart");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    fireEvent.click(screen.getByRole("button", { name: "View cart" }));
    expect(onUndo).toHaveBeenCalledOnce();
    expect(onOpenCart).toHaveBeenCalledOnce();
  });

  it("在悬停时暂停自动关闭，离开后继续", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<CartToast feedback={{ kind: "added", slug: "metric-dashboard" }} locale="en" onClose={onClose} onOpenCart={vi.fn()} onUndo={vi.fn()} />);

    const toast = screen.getByRole("status");
    fireEvent.mouseEnter(toast);
    vi.advanceTimersByTime(6000);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseLeave(toast);
    vi.advanceTimersByTime(5000);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
