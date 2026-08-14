import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CartToast } from "./CartToast";

describe("购物车反馈提示", () => {
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it("展示首次加入反馈，并提供查看购物车和撤销操作", () => {
    const onOpenCart = vi.fn();
    const onUndo = vi.fn();

    render(<CartToast feedback={{ kind: "added", slug: "metric-dashboard" }} locale="en" onClose={vi.fn()} onOpenCart={onOpenCart} onUndo={onUndo} />);

    expect(screen.getByRole("status")).toHaveTextContent("Added to cart");
    expect(screen.getByRole("status")).toHaveTextContent("Metric Dashboard");
    expect(screen.getByRole("status")).toHaveTextContent("$79");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    fireEvent.click(screen.getByRole("button", { name: "View cart" }));
    expect(onUndo).toHaveBeenCalledOnce();
    expect(onOpenCart).toHaveBeenCalledOnce();
  });

  it("展示重复加入反馈且不提供撤销", () => {
    render(<CartToast feedback={{ kind: "already-in-cart", slug: "metric-dashboard" }} locale="en" onClose={vi.fn()} onOpenCart={vi.fn()} onUndo={vi.fn()} />);

    expect(screen.getByRole("status")).toHaveTextContent("Already in your cart");
    expect(screen.getByRole("status")).toHaveTextContent("Metric Dashboard");
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
  });

  it("悬停时暂停自动关闭，离开后继续", () => {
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

  it("反馈更新时只保留一个提示并重置关闭计时器", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const view = render(<CartToast feedback={{ kind: "added", slug: "metric-dashboard" }} locale="en" onClose={onClose} onOpenCart={vi.fn()} onUndo={vi.fn()} />);

    vi.advanceTimersByTime(4500);
    view.rerender(<CartToast feedback={{ kind: "already-in-cart", slug: "metric-dashboard" }} locale="en" onClose={onClose} onOpenCart={vi.fn()} onUndo={vi.fn()} />);
    expect(screen.getByRole("status")).toHaveTextContent("Already in your cart");
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
    vi.advanceTimersByTime(4999);
    expect(onClose).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("显示主动切换计划通的反馈并保留撤销", () => {
    render(<CartToast feedback={{ kind: "bundle-switched", previousItems: ["metric-dashboard"] }} locale="en" onClose={vi.fn()} onOpenCart={vi.fn()} onUndo={vi.fn()} />);

    expect(screen.getByRole("status")).toHaveTextContent("Switched to All-Access Bundle");
    expect(screen.getByRole("status")).toHaveTextContent("Modulane All-Access Bundle");
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
  });

  it("批量推荐只显示一次推荐产品反馈", () => {
    render(<CartToast feedback={{ kind: "recommended-added", slugs: ["metric-dashboard", "admin-workspace"] }} locale="en" onClose={vi.fn()} onOpenCart={vi.fn()} onUndo={vi.fn()} />);

    expect(screen.getByRole("status")).toHaveTextContent("Recommended setup added");
    expect(screen.getByRole("status")).toHaveTextContent("Metric Dashboard");
    expect(screen.getByRole("status")).toHaveTextContent("Admin Workspace");
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
  });

  it("批量推荐显示中文单一反馈", () => {
    render(<CartToast feedback={{ kind: "recommended-added", slugs: ["metric-dashboard", "admin-workspace"] }} locale="zh" onClose={vi.fn()} onOpenCart={vi.fn()} onUndo={vi.fn()} />);

    expect(screen.getByRole("status")).toHaveTextContent("推荐产品已加入购物车");
  });
});
