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

  it("提供完整授权概览、Bundle 入口和六个 FAQ", () => {
    render(<LicensePage locale="en" />);

    expect(screen.getByRole("heading", { name: "LICENSE AT A GLANCE" })).toBeInTheDocument();
    expect(screen.getByText("One-time payment")).toBeInTheDocument();
    expect(screen.getByText("Future product updates included")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore the bundle" })).toHaveAttribute("href", "/en/products/all-access");
    expect(screen.getAllByRole("button")).toHaveLength(6);
  });

  it("中文授权概览不泄漏英文公共文案", () => {
    render(<LicensePage locale="zh" />);

    expect(screen.getByRole("heading", { name: "授权概览" })).toBeInTheDocument();
    expect(screen.getByText("一次性付款")).toBeInTheDocument();
    expect(screen.queryByText("LICENSE AT A GLANCE")).not.toBeInTheDocument();
  });
});
