import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SpatialStudio } from "./SpatialStudio";

vi.mock("../cart/CartProvider", () => ({ useCart: () => ({ add: vi.fn() }) }));
vi.mock("../live-preview/ProductPreviewFragment", () => ({ ProductPreviewFragment: () => <div data-testid="preview-fragment" /> }));

describe("Spatial Studio", () => {
  it("以稳定的沉浸式舞台承载产品切换，不再渲染旧三维画布", () => {
    render(<SpatialStudio locale="en" variant="spatial-showcase" />);

    expect(screen.getByRole("heading", { name: /arranged as a focused spatial system/i })).toBeInTheDocument();
    expect(screen.getByTestId("spatial-stage")).toHaveAttribute("data-focused-product", "overview");
    expect(screen.queryByRole("heading", { name: /Spatial Showcase/i })).not.toBeInTheDocument();
    expect(document.querySelector("canvas")).not.toBeInTheDocument();

    const metric = screen.getByRole("button", { name: /Metric Dashboard/i });
    fireEvent.click(metric);

    expect(metric).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("spatial-stage")).toHaveAttribute("data-focused-product", "metric-dashboard");
    expect(screen.getByTestId("spatial-context-plane")).toHaveTextContent("Metric Dashboard");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByTestId("spatial-stage")).toHaveAttribute("data-focused-product", "overview");
  });
});
