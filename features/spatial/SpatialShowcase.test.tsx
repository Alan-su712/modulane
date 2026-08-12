import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SpatialShowcase } from "./SpatialShowcase";

vi.mock("../cart/CartProvider", () => ({ useCart: () => ({ add: vi.fn() }) }));
vi.mock("../live-preview/ProductPreviewFragment", () => ({ ProductPreviewFragment: () => <div data-testid="preview-fragment" /> }));

describe("Spatial Showcase", () => {
  it("复用无画布的 Spatial Studio，并支持产品焦点与 Escape 返回总览", () => {
    render(<SpatialShowcase locale="en" />);

    expect(screen.getByRole("heading", { name: /arranged as a focused spatial system/i })).toBeInTheDocument();
    expect(document.querySelector("canvas")).not.toBeInTheDocument();
    const admin = screen.getByRole("button", { name: /Admin Workspace/i });
    fireEvent.click(admin);
    expect(admin).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("spatial-stage")).toHaveAttribute("data-focused-product", "admin-workspace");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(admin).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByTestId("spatial-stage")).toHaveAttribute("data-focused-product", "overview");
  });
});
