import { describe, expect, it, vi } from "vitest";

import { sendOrderConfirmationIfNeeded, type ConfirmationEmailDependencies } from "./confirmation-service";
import type { OrderConfirmationSnapshot } from "./confirmation";

const baseOrder: OrderConfirmationSnapshot = {
  confirmation_email_id: null,
  confirmation_email_sent_at: null,
  created_at: "2026-08-12T00:00:00.000Z",
  currency: "USD",
  customer_email: "buyer@example.test",
  id: "order-internal-uuid",
  items: [{
    created_at: "2026-08-12T00:00:00.000Z",
    display_name: "Modulane All-Access Bundle",
    id: "item-internal-uuid",
    line_total_amount: 20700,
    order_id: "order-internal-uuid",
    product_key: "all-access-bundle",
    quantity: 1,
    unit_amount: 20700,
  }],
  locale: "en",
  public_reference: "ord_phase2c_001",
  status: "paid",
  stripe_checkout_session_id: "cs_test_private_value",
  subtotal_amount: 20700,
  total_amount: 20700,
  updated_at: "2026-08-12T00:00:00.000Z",
};

function createDependencies(order: OrderConfirmationSnapshot = baseOrder): ConfirmationEmailDependencies {
  return {
    findConfirmationOrder: vi.fn(async () => order),
    markConfirmationEmailSent: vi.fn(async () => "saved" as const),
    send: vi.fn(async () => ({ id: "msg_test_123" })),
  };
}

type MockedDependencies = ConfirmationEmailDependencies & {
  findConfirmationOrder: ReturnType<typeof vi.fn>;
  markConfirmationEmailSent: ReturnType<typeof vi.fn>;
  send: ReturnType<typeof vi.fn>;
};

describe("订单确认邮件发送服务", () => {
  it("已有长期成功标记时跳过 Resend", async () => {
    const dependencies = createDependencies({
      ...baseOrder,
      confirmation_email_id: "msg_saved_123",
      confirmation_email_sent_at: "2026-08-12T01:00:00.000Z",
    });

    await expect(sendOrderConfirmationIfNeeded("order-internal-uuid", dependencies)).resolves.toEqual({
      messageId: "msg_saved_123",
      status: "already_sent",
    });
    expect(dependencies.send).not.toHaveBeenCalled();
    expect(dependencies.markConfirmationEmailSent).not.toHaveBeenCalled();
  });

  it.each(["pending", "checkout_created", "failed", "cancelled"] as const)("订单状态为 %s 时不发送付款成功邮件", async (status) => {
    const dependencies = createDependencies({ ...baseOrder, status });

    await expect(sendOrderConfirmationIfNeeded("order-internal-uuid", dependencies)).resolves.toEqual({ status: "skipped" });
    expect(dependencies.send).not.toHaveBeenCalled();
  });

  it("paid 订单使用稳定幂等键发送并保存结果", async () => {
    const dependencies = createDependencies();

    await expect(sendOrderConfirmationIfNeeded("order-internal-uuid", dependencies)).resolves.toMatchObject({
      messageId: "msg_test_123",
      status: "sent",
    });
    expect(dependencies.send).toHaveBeenCalledWith(expect.objectContaining({
      idempotencyKey: "order-confirmation/order-internal-uuid",
    }));
    expect(dependencies.markConfirmationEmailSent).toHaveBeenCalledWith(
      "order-internal-uuid",
      "msg_test_123",
      expect.any(String),
    );
  });

  it("Resend 失败时不持久化发送成功标记", async () => {
    const dependencies = createDependencies();
    const mockedDependencies = dependencies as MockedDependencies;
    mockedDependencies.send.mockRejectedValueOnce(new Error("Resend temporarily unavailable"));

    await expect(sendOrderConfirmationIfNeeded("order-internal-uuid", dependencies)).rejects.toThrow("Resend temporarily unavailable");
    expect(dependencies.markConfirmationEmailSent).not.toHaveBeenCalled();
  });

  it("Resend 已成功但持久化失败时允许用相同幂等键安全重试", async () => {
    const dependencies = createDependencies();
    const mockedDependencies = dependencies as MockedDependencies;
    mockedDependencies.markConfirmationEmailSent
      .mockRejectedValueOnce(new Error("database temporarily unavailable"))
      .mockResolvedValueOnce("saved");

    await expect(sendOrderConfirmationIfNeeded("order-internal-uuid", dependencies)).resolves.toMatchObject({ status: "sent" });

    expect(mockedDependencies.send).toHaveBeenCalledTimes(1);
    expect(mockedDependencies.send.mock.calls[0][0].idempotencyKey).toBe("order-confirmation/order-internal-uuid");
    expect(mockedDependencies.markConfirmationEmailSent).toHaveBeenCalledTimes(2);
  });

  it("持久化持续失败时向上抛出安全错误并保持稳定重试键", async () => {
    const dependencies = createDependencies();
    const mockedDependencies = dependencies as MockedDependencies;
    mockedDependencies.markConfirmationEmailSent.mockRejectedValue(new Error("database unavailable"));

    await expect(sendOrderConfirmationIfNeeded("order-internal-uuid", dependencies)).rejects.toThrow("Resend");
    expect(mockedDependencies.send.mock.calls[0][0].idempotencyKey).toBe("order-confirmation/order-internal-uuid");
    expect(mockedDependencies.markConfirmationEmailSent).toHaveBeenCalledTimes(3);
  });

  it("持久化失败后的下一次 Webhook 重试仍使用相同幂等键", async () => {
    const dependencies = createDependencies();
    const mockedDependencies = dependencies as MockedDependencies;
    mockedDependencies.markConfirmationEmailSent
      .mockRejectedValueOnce(new Error("database unavailable"))
      .mockRejectedValueOnce(new Error("database unavailable"))
      .mockRejectedValueOnce(new Error("database unavailable"))
      .mockResolvedValueOnce("saved");

    await expect(sendOrderConfirmationIfNeeded("order-internal-uuid", dependencies)).rejects.toThrow("未能持久化");
    await expect(sendOrderConfirmationIfNeeded("order-internal-uuid", dependencies)).resolves.toMatchObject({ status: "sent" });

    expect(mockedDependencies.send).toHaveBeenCalledTimes(2);
    expect(mockedDependencies.send.mock.calls[0][0].idempotencyKey).toBe("order-confirmation/order-internal-uuid");
    expect(mockedDependencies.send.mock.calls[1][0].idempotencyKey).toBe("order-confirmation/order-internal-uuid");
  });
});
