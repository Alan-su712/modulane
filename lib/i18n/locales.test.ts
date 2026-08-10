import { describe, expect, it } from "vitest";

import { getLocale, locales } from "./locales";

describe("语言目录", () => {
  it("只接受英语和中文路径段", () => {
    expect(locales).toEqual(["en", "zh"]);
    expect(getLocale("en")).toBe("en");
    expect(getLocale("zh")).toBe("zh");
    expect(getLocale("fr")).toBeNull();
  });
});
