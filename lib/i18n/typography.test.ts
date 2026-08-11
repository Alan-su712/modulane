import { describe, expect, it } from "vitest";

import { getLocaleTypography } from "./typography";

describe("语言排版映射", () => {
  it("为中文路由启用中文字体变量和适度字距", () => {
    expect(getLocaleTypography("zh")).toEqual({ className: "locale-zh", fontVariable: "--font-zh", letterSpacing: "0.01em" });
  });

  it("英文路由保持既有无衬线字体节奏", () => {
    expect(getLocaleTypography("en")).toEqual({ className: "locale-en", fontVariable: "--font-sans", letterSpacing: "normal" });
  });
});
