import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SystemMap } from "./SystemMap";

afterEach(cleanup);

describe("All-Access System Map", () => {
  it("renders six stable product identity fragments and shared benefits", () => {
    render(<SystemMap locale="en" />);

    const map = screen.getByTestId("bundle-system-map");
    expect(map).toHaveAttribute("data-modules", "6");
    expect(screen.getAllByTestId("system-map-module")).toHaveLength(6);
    expect(screen.getByText("Shared foundation")).toBeInTheDocument();
    expect(screen.getByText("Future products and updates included")).toBeInTheDocument();
    expect(map.querySelector("[data-preview-fragment]")).toBeNull();
  });
});
