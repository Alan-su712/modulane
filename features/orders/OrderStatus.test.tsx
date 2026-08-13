import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OrderStatus } from "./OrderStatus";

const order = {
  createdAt: "2026-08-12T00:00:00.000Z",
  currency: "USD",
  items: [{ amount: 24900, displayName: "Modulane All-Access Bundle", quantity: 1 }],
  publicReference: "ord_public_1234567890",
  status: "paid" as const,
  totalAmount: 24900,
};

describe("客户订单状态页面", () => {
  it("显示公开订单编号、状态、商品、数量、金额、总计和创建时间", () => {
    render(<OrderStatus locale="en" order={order} />);

    expect(screen.getByRole("heading", { level: 1, name: "Your order is in progress" })).toBeInTheDocument();
    expect(screen.getAllByText("ord_public_1234567890")).toHaveLength(1);
    expect(screen.queryByText("Order number")).not.toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Order progress" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("Modulane All-Access Bundle")).toBeInTheDocument();
    expect(screen.getByText("Aug 12, 2026")).toBeInTheDocument();
    expect(screen.getAllByText("US$249.00")).toHaveLength(3);
    expect(screen.getAllByText("1")).toHaveLength(2);
  });

  it("中文页面使用中文状态和字段标签", () => {
    render(<OrderStatus locale="zh" order={order} />);

    expect(screen.getByRole("heading", { level: 1, name: "订单进度" })).toBeInTheDocument();
    expect(screen.getByText("已付款")).toBeInTheDocument();
    expect(screen.getByText("已选择的产品")).toBeInTheDocument();
    expect(screen.getByText("数量")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "订单进度" })).toBeInTheDocument();
    expect(screen.getAllByText("合计")).toHaveLength(2);
    expect(screen.getByText("2026年8月12日")).toBeInTheDocument();
  });
});
