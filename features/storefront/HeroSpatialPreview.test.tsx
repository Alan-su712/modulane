import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { HeroSpatialPreview } from "./HeroSpatialPreview";

beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

describe("首页品牌组合 Hero", () => {
  it("不再展示旧 workflow 浮标或完整产品预览", () => {
    render(<HeroSpatialPreview locale="en" />);

    expect(screen.getByTestId("home-brand-composite")).toBeInTheDocument();
    expect(screen.queryByText("Workflow")).not.toBeInTheDocument();
    expect(screen.queryByText("12 open")).not.toBeInTheDocument();
    expect(screen.queryByText("Ready")).not.toBeInTheDocument();
    expect(screen.getByTestId("home-brand-composite").querySelector("[data-preview-fragment]")).toBeNull();
  });
});