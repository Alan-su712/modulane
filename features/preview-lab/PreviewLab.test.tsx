import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PreviewLab } from "./PreviewLab";

afterEach(cleanup);

describe("Preview Lab", () => {
  it("updates metric range, segment, row detail, and reset", () => {
    render(<PreviewLab locale="en" />);
    const sandbox = screen.getByTestId("metric-sandbox");

    fireEvent.click(screen.getByRole("button", { name: "90d" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Segment" }), { target: { value: "activation" } });
    fireEvent.click(screen.getByRole("button", { name: /Self-serve activation/i }));
    expect(sandbox).toHaveAttribute("data-range", "90d");
    expect(sandbox).toHaveAttribute("data-segment", "activation");
    expect(sandbox).toHaveAttribute("data-selected-row", "self-serve-activation");

    fireEvent.click(screen.getByRole("button", { name: "Reset metric sandbox" }));
    expect(sandbox).toHaveAttribute("data-range", "30d");
    expect(sandbox).toHaveAttribute("data-segment", "all");
    expect(sandbox).toHaveAttribute("data-selected-row", "none");
  });

  it("changes the SaaS preview through five controls", () => {
    render(<PreviewLab locale="en" />);
    const sandbox = screen.getByTestId("saas-sandbox");

    fireEvent.click(screen.getByRole("button", { name: "Hero: Proof" }));
    fireEvent.click(screen.getByRole("button", { name: "Theme: Dark" }));
    fireEvent.click(screen.getByRole("button", { name: "Billing: Annual" }));
    fireEvent.click(screen.getByRole("button", { name: "CTA: Book a demo" }));
    fireEvent.click(screen.getByRole("button", { name: "Testimonials: On" }));
    expect(sandbox).toHaveAttribute("data-hero", "proof");
    expect(sandbox).toHaveAttribute("data-theme-mode", "dark");
    expect(sandbox).toHaveAttribute("data-billing", "annual");
    expect(sandbox).toHaveAttribute("data-cta", "book");
    expect(screen.getByText("Trusted by teams shipping every week")).toBeInTheDocument();
  });
});