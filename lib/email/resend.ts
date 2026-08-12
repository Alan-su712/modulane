import "server-only";

import { Resend } from "resend";

import type { OrderConfirmationEmail } from "./confirmation";
import { readResendEnv } from "./resend-env";

export function createResendClient() {
  return new Resend(readResendEnv(process.env).apiKey);
}
export async function sendWithResend(message: OrderConfirmationEmail) {
  const { from } = readResendEnv(process.env);
  const { data, error } = await createResendClient().emails.send({
    from,
    html: message.html,
    subject: message.subject,
    text: message.text,
    to: message.to,
  }, { idempotencyKey: message.idempotencyKey });

  if (error) throw new Error(`Resend 确认邮件发送失败：${error.name || "api_error"}`);
  if (!data?.id) throw new Error("Resend 确认邮件发送失败：未返回邮件 ID。");

  return { id: data.id };
}
