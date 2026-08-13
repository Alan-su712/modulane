import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CartDrawer } from "./CartDrawer";
import { CartProvider, useCart } from "./CartProvider";

const individualSlugs = ["saas-launch-kit", "metric-dashboard", "ai-startup-kit", "developer-tool-kit", "fintech-launch", "admin-workspace"] as const;

function CartSeed() {
  const { add } = useCart();
  return <div>{individualSlugs.map((slug) => <button key={slug} onClick={() => add(slug)} type="button">Seed {slug}</button>)}</div>;
}

describe("Cart Drawer recommendation position", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    });
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it("renders the bundle recommendation before the six product items", async () => {
    render(<CartProvider><CartSeed /><CartDrawer locale="en" onClose={vi.fn()} open returnFocusRef={{ current: null }} /></CartProvider>);

    for (const slug of individualSlugs) fireEvent.click(screen.getByRole("button", { name: "Seed " + slug }));
    const recommendation = await screen.findByTestId("bundle-recommendation");
    const firstItem = screen.getByRole("heading", { name: "SaaS Launch Kit" }).closest("article");

    expect(firstItem).not.toBeNull();
    expect(Boolean(recommendation.compareDocumentPosition(firstItem!) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });
});