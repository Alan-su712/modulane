import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));

import { OrderLookup } from "./OrderLookup";

afterEach(() => {
  cleanup();
  mocks.push.mockReset();
});

describe("Order Lookup", () => {
  it("shows a validation error for incomplete references", () => {
    render(<OrderLookup locale="en" />);

    fireEvent.change(screen.getByRole("textbox", { name: "Order reference" }), { target: { value: "ord_" } });
    fireEvent.click(screen.getByRole("button", { name: "Track order" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter the full public order reference");
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("navigates with the complete public reference only", () => {
    render(<OrderLookup locale="en" />);

    fireEvent.change(screen.getByRole("textbox", { name: "Order reference" }), { target: { value: " ord_public_1234567890 " } });
    fireEvent.click(screen.getByRole("button", { name: "Track order" }));

    expect(mocks.push).toHaveBeenCalledWith("/en/orders/ord_public_1234567890");
  });
});