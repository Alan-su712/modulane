import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CartProvider } from "../cart/CartProvider";
import { PreviewLab } from "./PreviewLab";

vi.mock("../cart/CartProvider", async () => {
  const actual = await vi.importActual<typeof import("../cart/CartProvider")>("../cart/CartProvider");
  return { ...actual, useCart: () => ({ add: vi.fn() }) };
});
vi.mock("../live-preview/ProductPreviewFragment", () => ({ ProductPreviewFragment: () => <div data-testid="preview-fragment" /> }));

afterEach(cleanup);

describe("Preview Lab", () => {
  it("使用新的空间舞台并可以在产品轨道中切换焦点", () => {
    render(<CartProvider><PreviewLab locale="en" /></CartProvider>);

    expect(screen.getByRole("heading", { name: /arranged as a focused spatial system/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Admin Workspace/i }));
    expect(screen.getByTestId("spatial-stage")).toHaveAttribute("data-focused-product", "admin-workspace");
  });
});
