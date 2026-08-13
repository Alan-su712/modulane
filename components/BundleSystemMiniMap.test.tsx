import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { BundleSystemMiniMap } from "./BundleSystemMiniMap";

const productSlugs = [
  "saas-launch-kit",
  "metric-dashboard",
  "ai-startup-kit",
  "developer-tool-kit",
  "fintech-launch",
  "admin-workspace",
] as const;

afterEach(cleanup);

describe("BundleSystemMiniMap", () => {
  it("renders six stable product identities without the old preview fragment", () => {
    render(<BundleSystemMiniMap locale="en" />);

    const map = screen.getByTestId("bundle-system-mini-map");
    expect(map).toHaveAttribute("data-bundle-mini-map", "true");
    expect(map).toHaveAttribute("data-modules", "6");
    expect(map.querySelectorAll("[data-product-identity]")).toHaveLength(6);
    for (const slug of productSlugs) expect(map.querySelector(`[data-product-identity="${slug}"]`)).toBeInTheDocument();
    expect(map.querySelector("[data-preview-fragment]")).toBeNull();
    expect(map).toHaveTextContent("One commercial license");
    expect(map).toHaveTextContent("Future releases included");
  });
});
