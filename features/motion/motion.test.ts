import { describe, expect, it } from "vitest";

import { getMotionSettings } from "./motion";

describe("动效偏好", () => {
  it("为常规偏好提供短促且分层的过渡时间", () => {
    expect(getMotionSettings(false)).toEqual({ enabled: true, fast: 120, base: 180, slow: 280 });
  });

  it("在减少动效偏好下关闭非必要过渡", () => {
    expect(getMotionSettings(true)).toEqual({ enabled: false, fast: 0, base: 0, slow: 0 });
  });
});
