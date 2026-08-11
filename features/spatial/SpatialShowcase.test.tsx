import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SpatialShowcase } from "./SpatialShowcase";

vi.mock("../cart/CartProvider", () => ({ useCart: () => ({ add: vi.fn() }) }));
vi.mock("../live-preview/ProductPreviewFragment", () => ({ ProductPreviewFragment: () => <div data-testid="preview-fragment" /> }));

describe("空间展示焦点", () => {
  beforeEach(() => { vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null); });
  afterEach(() => { cleanup(); window.localStorage.clear(); vi.restoreAllMocks(); });

  it("可通过产品导航设置焦点，并可用 Escape 清除", () => {
    render(<SpatialShowcase locale="en" />);

    const admin = screen.getAllByRole("button", { name: /Admin Workspace/i }).find((button) => button.hasAttribute("aria-pressed"));
    if (!admin) throw new Error("未找到产品导航按钮");
    fireEvent.click(admin);
    expect(admin).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(admin).toHaveAttribute("aria-pressed", "false");
  });
});
