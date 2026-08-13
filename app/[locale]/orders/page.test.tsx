import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  notFound: vi.fn(() => { throw new Error("NEXT_NOT_FOUND"); }),
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("../../../components/SiteShell", () => ({ SiteShell: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("../../../features/orders/OrderLookup", () => ({ OrderLookup: () => null }));

import OrderLookupPage from "./page";

describe("order lookup route", () => {
  it("renders the locale lookup page", async () => {
    await expect(OrderLookupPage({ params: Promise.resolve({ locale: "en" }) })).resolves.toBeTruthy();
    expect(mocks.notFound).not.toHaveBeenCalled();
  });

  it("rejects unsupported locales", async () => {
    await expect(OrderLookupPage({ params: Promise.resolve({ locale: "fr" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});