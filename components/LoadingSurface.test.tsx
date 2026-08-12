import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LoadingSurface } from "./LoadingSurface";

afterEach(cleanup);

describe("统一加载骨架", () => {
  it("公开订单加载态只显示当前语言并保留内容层级", () => {
    render(<LoadingSurface kind="public" locale="en" />);

    expect(screen.getByTestId("loading-skeleton")).toHaveTextContent("Order tracking");
    expect(screen.getByTestId("loading-skeleton")).not.toHaveTextContent("订单");
    expect(screen.getByTestId("loading-skeleton")).toHaveAttribute("data-loading-kind", "public");
  });

  it("管理端加载态只显示中文并保留工作区骨架", () => {
    render(<LoadingSurface kind="demo-admin" locale="zh" />);

    expect(screen.getByTestId("loading-skeleton")).toHaveTextContent("订单工作台");
    expect(screen.getByTestId("loading-skeleton")).not.toHaveTextContent("Loading");
    expect(screen.getAllByTestId("loading-row")).toHaveLength(4);
  });
});
