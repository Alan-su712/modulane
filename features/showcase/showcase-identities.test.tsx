import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";


import { CatalogShowcase } from "./CatalogShowcase";
import { DetailShowcase } from "./DetailShowcase";
import { showcaseIdentities, type ShowcaseSlug } from "./showcase-identities";

afterEach(cleanup);

const identities = Object.entries(showcaseIdentities) as Array<[ShowcaseSlug, (typeof showcaseIdentities)[ShowcaseSlug]]>;

describe("产品视觉身份场景", () => {
  it.each(identities)("目录 %s 使用独立的场景构图", (slug, identity) => {
    const { container } = render(<CatalogShowcase locale="en" slug={slug} />);
    const surface = container.querySelector(`[data-testid=\"catalog-showcase-${slug}\"]`);

    expect(surface).toHaveAttribute("data-showcase-surface", "catalog");
    expect(surface).toHaveAttribute("data-product-identity", slug);
    expect(surface).toHaveAttribute("data-scene", identity.catalogScene);
    expect(surface?.querySelector("[data-preview-fragment]")).toBeNull();
  });

  it.each(identities)("详情 %s 使用独立的架构", (slug, identity) => {
    const { container } = render(<DetailShowcase locale="en" slug={slug} />);
    const surface = container.querySelector(`[data-testid=\"detail-showcase-${slug}\"]`);

    expect(surface).toHaveAttribute("data-showcase-surface", "detail");
    expect(surface).toHaveAttribute("data-product-identity", slug);
    expect(surface).toHaveAttribute("data-detail-architecture", identity.detailArchitecture);
    expect(surface?.querySelector("[data-preview-fragment]")).toBeNull();
  });

  it("Metric insight exposes fluid layout semantics without changing its copy", () => {
    render(<DetailShowcase locale="en" slug="metric-dashboard" />);

    const insight = screen.getByTestId("metric-insight");
    expect(insight).toHaveAttribute("data-insight-layout", "fluid");
    expect(screen.getByTestId("metric-insight-copy")).toHaveTextContent("Growth is concentrated in core product workspaces; watch self-serve activation next.");
  });
});
