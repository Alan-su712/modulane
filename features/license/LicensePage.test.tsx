import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LicensePage } from "./LicensePage";

afterEach(cleanup);

describe("许可证页面", () => {
  it("FAQ 使用稳定的可访问折叠结构", () => {
    render(<LicensePage locale="en" />);

    const question = screen.getByRole("button", { name: "Is this a one-time payment?" });
    expect(question).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(question);
    expect(question).toHaveAttribute("aria-expanded", "false");
    expect(question).toHaveAttribute("aria-controls");
  });
});
