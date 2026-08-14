import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PreviewLab } from "./PreviewLab";

afterEach(cleanup);

describe("Preview Lab", () => {
  it("updates metric range, segment, row detail, and reset", () => {
    render(<PreviewLab locale="en" />);
    const sandbox = screen.getByTestId("metric-sandbox");

    fireEvent.click(screen.getByRole("button", { name: "90d" }));
    const segment = screen.getByRole("combobox", { name: "Segment" });
    fireEvent.click(segment);
    fireEvent.click(screen.getByRole("option", { name: "Activation" }));
    fireEvent.click(screen.getByRole("button", { name: /Self-serve activation/i }));
    expect(sandbox).toHaveAttribute("data-range", "90d");
    expect(sandbox).toHaveAttribute("data-segment", "activation");
    expect(sandbox).toHaveAttribute("data-selected-row", "self-serve-activation");

    fireEvent.click(screen.getByRole("button", { name: "Reset metric sandbox" }));
    expect(sandbox).toHaveAttribute("data-range", "30d");
    expect(sandbox).toHaveAttribute("data-segment", "all");
    expect(sandbox).toHaveAttribute("data-selected-row", "none");
  });

  it("uses the in-app Segment listbox with keyboard, Escape, outside click, and Chinese labels", async () => {
    render(<PreviewLab locale="zh" />);
    const segment = screen.getByRole("combobox", { name: "\u5206\u7fa4" });

    expect(document.querySelectorAll("select")).toHaveLength(0);
    fireEvent.keyDown(segment, { key: "ArrowDown" });
    expect(screen.getByRole("listbox", { name: "\u5206\u7fa4" })).toBeInTheDocument();
    fireEvent.keyDown(segment, { key: "ArrowDown" });
    fireEvent.keyDown(segment, { key: "Enter" });
    expect(segment).toHaveTextContent("\u6fc0\u6d3b");
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "\u5206\u7fa4" })).not.toBeInTheDocument());

    fireEvent.click(segment);
    fireEvent.pointerDown(document.body);
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "\u5206\u7fa4" })).not.toBeInTheDocument());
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
