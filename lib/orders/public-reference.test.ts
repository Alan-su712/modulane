import { describe, expect, it } from "vitest";

import { isPublicOrderReference } from "./public-reference";

describe("public order reference validation", () => {
  it("accepts a complete public reference", () => {
    expect(isPublicOrderReference("ord_public_1234567890")).toBe(true);
    expect(isPublicOrderReference(" ord_phase-3_abc ")).toBe(true);
  });

  it("rejects partial references and other lookup inputs", () => {
    expect(isPublicOrderReference("ord_")).toBe(false);
    expect(isPublicOrderReference("public_1234567890")).toBe(false);
    expect(isPublicOrderReference("ord_public_123/456")).toBe(false);
    expect(isPublicOrderReference("")).toBe(false);
  });
});