import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DetailNarrative } from "./DetailNarrative";
import { showcaseIdentities, type ShowcaseSlug } from "./showcase-identities";

afterEach(cleanup);

describe("product detail narratives", () => {
  it.each(Object.keys(showcaseIdentities) as ShowcaseSlug[]) ("%s has its own architecture", (slug) => {
    render(<DetailNarrative locale="en" slug={slug} />);

    const narrative = screen.getByTestId(`detail-narrative-${slug}`);
    expect(narrative).toHaveAttribute("data-product-identity", slug);
    expect(narrative).toHaveAttribute("data-detail-narrative", showcaseIdentities[slug].detailArchitecture);
    expect(narrative).toHaveAttribute("data-detail-alignment", "editorial-grid");
    expect(narrative.querySelectorAll("[data-narrative-lane]")).toHaveLength(3);
  });
});
