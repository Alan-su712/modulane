import { describe, expect, it } from "vitest";

import { getLocaleTypography } from "./typography";

describe("语言排版映射", () => {
  it("中文路由默认使用现代无衬线，Serif 仅作为显式 editorial 角色", () => {
    expect(getLocaleTypography("zh")).toEqual({
      className: "locale-zh",
      displayVariable: "--font-zh-body",
      bodyVariable: "--font-zh-body",
      editorialVariable: "--font-zh-display",
      letterSpacing: "0.01em",
    });
  });

  it("英文路由区分品牌标题字体与正文界面字体", () => {
    expect(getLocaleTypography("en")).toEqual({
      className: "locale-en",
      displayVariable: "--font-en-display",
      bodyVariable: "--font-en-body",
      editorialVariable: "--font-en-display",
      letterSpacing: "normal",
    });
  });
});
