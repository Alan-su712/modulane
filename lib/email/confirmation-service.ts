import type { OrderConfirmationEmail, OrderConfirmationSnapshot } from "./confirmation";
import { buildOrderConfirmationEmail } from "./confirmation";

export type ConfirmationEmailPersistenceResult = "saved" | "already_saved";

export type ConfirmationEmailDependencies = {
  findConfirmationOrder: (orderId: string) => Promise<OrderConfirmationSnapshot | null>;
  markConfirmationEmailSent: (orderId: string, messageId: string, sentAt: string) => Promise<ConfirmationEmailPersistenceResult>;
  send: (message: OrderConfirmationEmail) => Promise<{ id: string }>;
};

export type ConfirmationEmailResult =
  | { messageId: string | null; status: "already_sent" }
  | { messageId: string; status: "sent" }
  | { status: "skipped" };

const paymentConfirmedStatuses = new Set(["paid", "delivery_pending", "delivered"]);
const persistenceAttempts = 3;

async function persistSendResult(orderId: string, messageId: string, sentAt: string, dependencies: ConfirmationEmailDependencies) {
  for (let attempt = 0; attempt < persistenceAttempts; attempt += 1) {
    try {
      return await dependencies.markConfirmationEmailSent(orderId, messageId, sentAt);
    } catch {
      if (attempt === persistenceAttempts - 1) {
        throw new Error("Resend 已接受确认邮件，但发送结果未能持久化。");
      }
    }
  }

  throw new Error("Resend 已接受确认邮件，但发送结果未能持久化。");
}

export async function sendOrderConfirmationIfNeeded(orderId: string, dependencies: ConfirmationEmailDependencies): Promise<ConfirmationEmailResult> {
  const order = await dependencies.findConfirmationOrder(orderId);
  if (!order) throw new Error("确认邮件发送失败：订单不存在。");
  if (order.confirmation_email_sent_at) {
    return { messageId: order.confirmation_email_id, status: "already_sent" };
  }
  if (!paymentConfirmedStatuses.has(order.status)) return { status: "skipped" };

  const email = buildOrderConfirmationEmail(order);
  const result = await dependencies.send(email);
  const persistenceResult = await persistSendResult(order.id, result.id, new Date().toISOString(), dependencies);

  if (persistenceResult === "already_saved") {
    return { messageId: result.id, status: "already_sent" };
  }

  return { messageId: result.id, status: "sent" };
}
