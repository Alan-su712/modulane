import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FeaturedProducts } from "./FeaturedProducts";
import { WorkflowComposition } from "./HomeWorkflow";

afterEach(cleanup);

describe("\u9996\u9875\u5c55\u793a\u8eab\u4efd", () => {
  it("\u9996\u9875\u4f7f\u7528\u4e09\u4e2a\u4ea7\u54c1\u8eab\u4efd\u63d0\u793a", () => {
    render(<FeaturedProducts locale="en" />);

    expect(screen.getByTestId("home-featured-cues")).toBeInTheDocument();
    expect(screen.getAllByTestId("home-identity-cue")).toHaveLength(3);
    expect(screen.getByTestId("home-featured-cues").querySelector("[data-preview-fragment]")).toBeNull();
  });

  it("Working Interfaces \u4f7f\u7528\u62bd\u8c61\u5de5\u4f5c\u6d41", () => {
    render(<WorkflowComposition locale="en" />);

    expect(screen.getByTestId("home-workflow-composition")).toHaveAttribute("data-workflow", "input-process-signal-decision-output");
    expect(screen.getAllByTestId("workflow-node")).toHaveLength(5);
    expect(screen.queryByTestId("catalog-showcase-metric-dashboard")).toBeNull();
  });
});
