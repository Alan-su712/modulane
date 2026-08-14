import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../features/cart/CartProvider", () => ({
  useCart: () => ({ items: [], feedback: null, clearFeedback: vi.fn(), undo: vi.fn() }),
}));
vi.mock("../features/cart/CartDrawer", () => ({ CartDrawer: () => null }));
vi.mock("../features/cart/CartToast", () => ({ CartToast: () => null }));
vi.mock("./BundleSystemMiniMap", () => ({ BundleSystemMiniMap: () => null }));
vi.mock("./theme/ThemeToggle", () => ({
  ThemeSettings: () => <div />,
  ThemeShortcut: () => <button aria-label="Theme" type="button" />,
}));

import { SiteShell } from "./SiteShell";

afterEach(cleanup);

describe("SiteShell AI 产品顾问入口", () => {
  it("将 AI 入口放在购物车左侧并从桌面中间导航移除", () => {
    render(<SiteShell locale="en"><main>Content</main></SiteShell>);

    const primaryNavigation = screen.getByRole("navigation", { name: "Primary navigation" });
    expect(within(primaryNavigation).queryByRole("link", { name: "AI Advisor" })).not.toBeInTheDocument();

    const advisorLink = screen.getByTestId("ai-advisor-nav");
    const cartButton = screen.getByRole("button", { name: "Open cart" });
    expect(advisorLink).toHaveAttribute("href", "/en/ai-advisor");
    expect(advisorLink).toHaveTextContent("AI Advisor");
    expect(advisorLink.querySelector("svg")).toBeTruthy();
    expect(advisorLink.compareDocumentPosition(cartButton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
