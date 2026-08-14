import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CartProvider, useCart } from "../cart/CartProvider";
import { ReviewOrder } from "./ReviewOrder";

const individualSlugs = ["saas-launch-kit", "metric-dashboard", "ai-startup-kit", "developer-tool-kit", "fintech-launch", "admin-workspace"] as const;

function CartSeed() {
  const { add } = useCart();
  return <div>{individualSlugs.map((slug) => <button key={slug} onClick={() => add(slug)} type="button">Seed {slug}</button>)}</div>;
}

function renderReview({ showTestPaymentHint = false }: { showTestPaymentHint?: boolean } = {}) {
  return render(<CartProvider><CartSeed /><ReviewOrder locale="en" showTestPaymentHint={showTestPaymentHint} /></CartProvider>);
}

async function seedAllProducts() {
  for (const slug of individualSlugs) fireEvent.click(screen.getByRole("button", { name: `Seed ${slug}` }));
  await waitFor(() => expect(screen.getByText("6 items")).toBeInTheDocument());
}

async function seedOneProduct() {
  fireEvent.click(screen.getByRole("button", { name: "Seed metric-dashboard" }));
  await waitFor(() => expect(screen.getByText("1 item")).toBeInTheDocument());
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("Review Order 计划通推荐", () => {
  it("六个单品继续结算时显示克制推荐", async () => {
    renderReview();
    await seedAllProducts();

    expect(screen.getByTestId("bundle-recommendation")).toBeInTheDocument();
    const secureCheckout = screen.getByRole("complementary", { name: "Secure checkout" });
    expect(within(secureCheckout).getByTestId("bundle-recommendation")).toBeInTheDocument();
    const orderTotal = within(secureCheckout).getByText("ORDER TOTAL").parentElement;
    if (!(orderTotal instanceof HTMLElement)) throw new Error("Order total row was not rendered");
    expect(within(orderTotal).getByText("$414")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Products and license" })).not.toContainElement(screen.getByTestId("bundle-recommendation"));
    expect(within(screen.getByTestId("bundle-recommendation")).getByText("$414")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Keep individual products" }));
    expect(screen.queryByTestId("bundle-recommendation")).not.toBeInTheDocument();
    expect(screen.getByText("6 items")).toBeInTheDocument();
  });

  it("主动切换后 Review Order 只保留一个计划通商品", async () => {
    renderReview();
    await seedAllProducts();

    fireEvent.click(screen.getByRole("button", { name: "Switch to All-Access Bundle" }));

    await waitFor(() => expect(screen.getByText("1 item")).toBeInTheDocument());
    expect(screen.queryByTestId("bundle-recommendation")).not.toBeInTheDocument();
    expect(screen.getByText("Modulane All-Access Bundle")).toBeInTheDocument();
  });

  it("uses inline email validation instead of native browser validation", async () => {
    renderReview();
    await seedOneProduct();

    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const input = screen.getByLabelText("Email for your order");
    const form = input.closest("form");
    if (!(form instanceof HTMLFormElement)) throw new Error("Review Order form was not rendered");

    expect(form).toHaveAttribute("novalidate");
    expect(input).not.toHaveAttribute("required");
    fireEvent.submit(form);
    expect(await screen.findByText("Please enter your email address.")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "review-email-error");
    expect(input).toHaveFocus();
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "not-an-email" } });
    fireEvent.submit(form);
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "buyer@example.com" } });
    expect(screen.queryByText("Enter a valid email address.")).not.toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(input).not.toHaveAttribute("aria-describedby");
  });

  it("在测试支付模式下显示测试卡提示", async () => {
    renderReview({ showTestPaymentHint: true });
    await seedOneProduct();

    expect(screen.getByTestId("test-payment-hint")).toHaveTextContent("4242 4242 4242 4242");
  });

  it("正式支付模式不显示测试卡提示", async () => {
    renderReview();
    await seedOneProduct();

    expect(screen.queryByTestId("test-payment-hint")).not.toBeInTheDocument();
  });
});
