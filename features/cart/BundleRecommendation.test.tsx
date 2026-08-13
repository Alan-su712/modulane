import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { BundleRecommendation as BundleRecommendationData } from "./bundle-recommendation";
import { BundleRecommendation } from "./BundleRecommendation";

const recommendation: BundleRecommendationData = {
  individualSlugs: ["saas-launch-kit", "metric-dashboard", "ai-startup-kit", "developer-tool-kit", "fintech-launch", "admin-workspace"],
  individualTotal: 414,
  bundleTotal: 249,
  savings: 165,
};

afterEach(cleanup);

describe("计划通升级推荐展示", () => {
  it("英文显示动态金额并支持切换或保留单品", () => {
    const onSwitch = vi.fn();
    const onKeep = vi.fn();
    render(<BundleRecommendation locale="en" onKeep={onKeep} onSwitch={onSwitch} recommendation={recommendation} />);

    expect(screen.getByRole("heading", { name: "Switch to Modulane All-Access Bundle" })).toBeInTheDocument();
    expect(screen.getByText("Individual products")).toBeInTheDocument();
    expect(screen.getByText("$414")).toBeInTheDocument();
    expect(screen.getByText("You save")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Switch to All-Access Bundle" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep individual products" }));
    expect(onSwitch).toHaveBeenCalledOnce();
    expect(onKeep).toHaveBeenCalledOnce();
  });

  it("中文不泄漏英文推荐文案", () => {
    render(<BundleRecommendation locale="zh" onKeep={vi.fn()} onSwitch={vi.fn()} recommendation={recommendation} />);

    expect(screen.getByRole("heading", { name: "改用计划通" })).toBeInTheDocument();
    expect(screen.getByText("单独购买")).toBeInTheDocument();
    expect(screen.getByText("节省")).toBeInTheDocument();
    expect(screen.queryByText("Switch to Modulane All-Access Bundle")).not.toBeInTheDocument();
  });
});
