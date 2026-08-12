import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PreviewLab } from "./PreviewLab";
import { CartProvider } from "../cart/CartProvider";

afterEach(cleanup);

describe("空间画廊", () => {
  it("可以在产品轨道中切换焦点产品", () => {
    render(<CartProvider><PreviewLab locale="en" /></CartProvider>);

    expect(screen.getByText("Spatial Gallery", { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Admin Workspace/ }));
    expect(screen.getByRole("heading", { name: "Admin Workspace" })).toBeInTheDocument();
  });
});
