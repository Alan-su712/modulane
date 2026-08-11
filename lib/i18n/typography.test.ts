import { describe, expect, it } from "vitest";

import { getLocaleTypography } from "./typography";

describe("语言排版映射", () => {
  it("中文路由使用独立的编辑型标题字体和清晰的界面字体", () => {
    expect(getLocaleTypography("zh")).toEqual({
      className: "locale-zh",
      displayVariable: "--font-zh-display",
      bodyVariable: "--font-zh-body",
      letterSpacing: "0.01em",
    });
  });

  it("英文路由区分品牌标题字体与正文界面字体", () => {
    expect(getLocaleTypography("en")).toEqual({
      className: "locale-en",
      displayVariable: "--font-en-display",
      bodyVariable: "--font-en-body",
      letterSpacing: "normal",
    });
  });
});
