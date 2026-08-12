import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }) }));

import { DemoAdmin } from "./DemoAdmin";
import type { AdminOrder } from "./orders";

const order: AdminOrder = {
  createdAt: "2026-08-12T00:00:00.000Z",
  currency: "USD",
  customer: "b***@example.test",
  items: [{ amount: 24900, displayName: "Modulane All-Access Bundle", quantity: 1 }],
  publicReference: "ord_paid_1234567890",
  status: "paid",
  totalAmount: 24900,
};

describe("Demo Admin 数据状态", () => {
  it("使用真实订单 DTO 渲染公开编号、商品和掩码客户", () => {
    render(<DemoAdmin locale="en" orders={[order]} state="ready" />);

    expect(screen.getByRole("row", { name: /ord_paid_1234567890/ })).toBeInTheDocument();
    expect(screen.getAllByText("Modulane All-Access Bundle", { exact: true })).toHaveLength(2);
    expect(screen.getAllByText("b***@example.test", { exact: true })).toHaveLength(2);
    expect(screen.queryByText("ORD-1042")).not.toBeInTheDocument();
  });

  it("空数据和加载错误显示明确状态且不访问不存在的首条订单", () => {
    const { rerender } = render(<DemoAdmin locale="en" orders={[]} state="empty" />);
    expect(screen.getByText("No orders yet")).toBeInTheDocument();

    rerender(<DemoAdmin locale="zh" orders={[]} state="error" />);
    expect(screen.getByText("订单暂时无法加载")).toBeInTheDocument();

    rerender(<DemoAdmin locale="en" orders={[]} state="unavailable" />);
    expect(screen.getByText("Admin access is not configured")).toBeInTheDocument();
  });

  it("关闭 Inspector 后不自动重新打开首条订单", () => {
    render(<DemoAdmin locale="en" orders={[order]} state="ready" />);

    fireEvent.click(screen.getByRole("button", { name: "Clear selected order" }));

    expect(screen.getByRole("complementary", { name: "Order details" })).not.toHaveTextContent("Modulane All-Access Bundle");
  });
});
