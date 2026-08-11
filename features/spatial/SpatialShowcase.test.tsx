import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SpatialShowcase } from "./SpatialShowcase";

vi.mock("../cart/CartProvider", () => ({ useCart: () => ({ add: vi.fn() }) }));
vi.mock("../live-preview/ProductPreviewFragment", () => ({ ProductPreviewFragment: () => <div data-testid="preview-fragment" /> }));

describe("空间展示焦点", () => {
  beforeEach(() => { vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null); });

  it("默认显示总览，并让产品 rail 与 Escape 共用焦点状态", () => {
    render(<SpatialShowcase locale="en" />);
    expect(screen.getByRole("heading", { name: /Six modules/i })).toBeInTheDocument();

    const admin = screen.getAllByRole("button", { name: /Admin Workspace/i }).find((button) => button.hasAttribute("aria-pressed"));
    if (!admin) throw new Error("未找到产品导航按钮");
    fireEvent.click(admin);
    expect(admin).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: "Admin Workspace" })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(admin).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("heading", { name: /Six modules/i })).toBeInTheDocument();
  });
});
