import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AdvisorResult } from "../../lib/ai/product-advisor-contract";
import { AIAdvisorPage } from "./AIAdvisorPage";

const cartMocks = vi.hoisted(() => ({
  add: vi.fn(),
  addRecommendedProducts: vi.fn(),
}));

vi.mock("../cart/CartProvider", () => ({
  useCart: () => cartMocks,
}));

const result: AdvisorResult = {
  projectSummary: "A launch system with a public product surface, metrics, and a focused internal workspace.",
  recommendedProducts: [
    { slug: "saas-launch-kit", priority: "primary", reason: "Gives the launch story a clear and shippable starting point." },
    { slug: "metric-dashboard", priority: "primary", reason: "Provides a focused surface for product metrics and operational signals." },
    { slug: "ai-startup-kit", priority: "supporting", reason: "Adds a product presentation layer for an AI workflow." },
    { slug: "admin-workspace", priority: "supporting", reason: "Covers the internal operating surface without overbuilding it." },
  ],
  bundleFit: "recommended",
  bundleReason: "The complete system costs less than the selected products and keeps the surfaces consistent.",
  tradeoffs: ["The bundle is the better value if all four surfaces are in scope."],
};

function validBrief() {
  return "A B2B analytics SaaS that needs a launch site and metrics dashboard.";
}

afterEach(() => {
  vi.restoreAllMocks();
  cartMocks.add.mockReset();
  cartMocks.addRecommendedProducts.mockReset();
});

describe("AI 产品顾问页面", () => {
  it("在客户端执行相同的项目简介长度规则", () => {
    render(<AIAdvisorPage locale="en" />);

    fireEvent.change(screen.getByLabelText("What are you building?"), { target: { value: "Too short" } });
    fireEvent.click(screen.getByRole("button", { name: "Recommend my setup" }));

    expect(screen.getByRole("alert")).toHaveTextContent("20");
    expect(screen.getByText("Describe what you're building.")).toBeInTheDocument();
  });

  it("点击示例只填充表单，不发起请求", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<AIAdvisorPage locale="en" />);

    fireEvent.click(screen.getByRole("button", { name: "B2B SaaS launch" }));

    expect(screen.getByLabelText("What are you building?")).toHaveValue("A B2B analytics SaaS that needs a launch site, metrics dashboard, and an internal operations workspace.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("使用站内 Project type listbox，并支持键盘选择与 Escape", async () => {
    render(<AIAdvisorPage locale="en" />);
    const trigger = screen.getByRole("combobox", { name: "Project type (optional)" });

    expect(document.querySelectorAll("select")).toHaveLength(0);
    fireEvent.click(trigger);
    expect(screen.getByRole("listbox", { name: "Project type (optional)" })).toBeInTheDocument();

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(trigger).toHaveTextContent("SaaS product");
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "Project type (optional)" })).not.toBeInTheDocument());

    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "Project type (optional)" })).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("在英文指导面板显示匹配视角", () => {
    render(<AIAdvisorPage locale="en" />);

    const lens = screen.getByTestId("advisor-matching-lens");
    expect(lens).toHaveTextContent("MATCHING LENS");
    expect(lens).toHaveTextContent("Launch surface");
    expect(lens).toHaveTextContent("Product intelligence");
    expect(lens).toHaveTextContent("Operating surface");
  });

  it("在中文指导面板显示匹配视角", () => {
    render(<AIAdvisorPage locale="zh" />);

    const lens = screen.getByTestId("advisor-matching-lens");
    expect(lens).toHaveTextContent("匹配视角");
    expect(lens).toHaveTextContent("发布入口");
    expect(lens).toHaveTextContent("产品洞察");
    expect(lens).toHaveTextContent("运营工作区");
  });

  it("显示推荐结果并一次性加入推荐产品", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(result), { status: 200 })));
    render(<AIAdvisorPage locale="en" />);

    fireEvent.change(screen.getByLabelText("What are you building?"), { target: { value: validBrief() } });
    fireEvent.click(screen.getByRole("button", { name: "Recommend my setup" }));

    await waitFor(() => expect(screen.getByTestId("advisor-result")).toBeInTheDocument());
    expect(screen.getByText("RECOMMENDED SETUP")).toBeInTheDocument();
    expect(screen.getByText("Save $37")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add recommended products" }));
    expect(cartMocks.addRecommendedProducts).toHaveBeenCalledTimes(1);
    expect(cartMocks.addRecommendedProducts).toHaveBeenCalledWith([
      "saas-launch-kit",
      "metric-dashboard",
      "ai-startup-kit",
      "admin-workspace",
    ]);
  });

  it("shows the English AI disclosure after a successful recommendation", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(result), { status: 200 })));
    render(<AIAdvisorPage locale="en" />);

    const brief = screen.getByLabelText("What are you building?");
    expect(brief).toHaveAttribute("aria-describedby", expect.stringContaining("advisor-brief-privacy"));
    expect(screen.getByText("Do not include passwords, API keys, or other sensitive information. Your project brief is processed by a third-party AI service to generate recommendations.")).toBeInTheDocument();

    fireEvent.change(brief, { target: { value: validBrief() } });
    fireEvent.click(screen.getByRole("button", { name: "Recommend my setup" }));

    await waitFor(() => expect(screen.getByTestId("advisor-result")).toBeInTheDocument());
    expect(screen.getByText("AI-GENERATED RECOMMENDATION")).toBeInTheDocument();
    expect(screen.getByText("This recommendation is generated by AI and may contain errors or omissions. For reference only. Product details and pricing are determined by the Modulane catalog.")).toBeInTheDocument();
    expect(screen.queryByText(/DeepSeek/i)).not.toBeInTheDocument();
  });

  it("shows the localized AI disclosure and privacy notice in Chinese", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(result), { status: 200 })));
    render(<AIAdvisorPage locale="zh" />);

    const brief = screen.getByLabelText("你正在构建什么？");
    expect(brief).toHaveAttribute("aria-describedby", expect.stringContaining("advisor-brief-privacy"));
    expect(screen.getByText("请勿输入密码、API 密钥或其他敏感信息。项目描述将由第三方 AI 服务处理，以生成产品建议。")).toBeInTheDocument();

    fireEvent.change(brief, { target: { value: "一个需要营销网站、数据分析和运营后台的 B2B 产品。" } });
    fireEvent.click(screen.getByRole("button", { name: "推荐产品组合" }));

    await waitFor(() => expect(screen.getByTestId("advisor-result")).toBeInTheDocument());
    expect(screen.getByText("AI 生成内容")).toBeInTheDocument();
    expect(screen.getByText("本建议由 AI 根据你的项目描述生成，可能存在错误或遗漏，仅供参考。产品信息与价格以 Modulane 当前目录为准。")).toBeInTheDocument();
    expect(screen.queryByText(/DeepSeek/i)).not.toBeInTheDocument();
  });

  it("显示通用错误，不泄漏供应商错误内容", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "advisor_unavailable" }), { status: 503 })));
    render(<AIAdvisorPage locale="zh" />);

    fireEvent.change(screen.getByLabelText("你正在构建什么？"), { target: { value: "一个需要营销网站、数据分析和运营后台的 B2B 产品。" } });
    fireEvent.click(screen.getByRole("button", { name: "推荐产品组合" }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("暂时无法完成"));
    expect(screen.queryByText(/DeepSeek|Authorization|insufficient balance|raw provider/i)).not.toBeInTheDocument();
  });
});
