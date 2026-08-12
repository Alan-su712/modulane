import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../supabase/database";
import { assertOrderStatusTransition, type OrderDraft, type OrderStatus } from "./domain";
import { mapDraftToCreateOrderArgs } from "./repository-mapping";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

export class OrderRepository {
  constructor(private readonly client: SupabaseClient<Database>) {}

  async create(draft: OrderDraft) {
    const { data, error } = await this.client.rpc("create_order_with_items", mapDraftToCreateOrderArgs(draft));
    if (error || !data) throw new Error(`创建订单失败：${error?.message ?? "数据库没有返回订单。"}`);
    return data as OrderRow;
  }

  async findByPublicReference(publicReference: string) {
    const { data, error } = await this.client.from("orders").select().eq("public_reference", publicReference).maybeSingle();
    if (error) throw new Error(`查询订单失败：${error.message}`);
    return data;
  }

  async findById(orderId: string) {
    const { data, error } = await this.client.from("orders").select().eq("id", orderId).maybeSingle();
    if (error) throw new Error(`查询订单失败：${error.message}`);
    return data;
  }

  async findByStripeCheckoutSessionId(sessionId: string) {
    const { data, error } = await this.client.from("orders").select().eq("stripe_checkout_session_id", sessionId).maybeSingle();
    if (error) throw new Error(`查询 Stripe Checkout 订单失败：${error.message}`);
    return data;
  }

  async findConfirmationOrder(orderId: string) {
    const order = await this.findById(orderId);
    if (!order) return null;

    const { data: items, error } = await this.client.from("order_items").select().eq("order_id", orderId).order("created_at", { ascending: true });
    if (error) throw new Error(`查询订单商品快照失败：${error.message}`);

    return { ...order, items: items ?? [] };
  }

  async markConfirmationEmailSent(orderId: string, messageId: string, sentAt: string): Promise<"saved" | "already_saved"> {
    const { data, error } = await this.client
      .from("orders")
      .update({ confirmation_email_id: messageId, confirmation_email_sent_at: sentAt })
      .eq("id", orderId)
      .is("confirmation_email_sent_at", null)
      .select()
      .maybeSingle();
    if (error) throw new Error(`保存确认邮件发送结果失败：${error.message}`);
    if (data) return "saved";

    const latest = await this.findById(orderId);
    if (latest?.confirmation_email_sent_at) return "already_saved";
    throw new Error("保存确认邮件发送结果失败：订单不存在或发送结果已被其他请求改变。");
  }

  async attachCheckoutSession(orderId: string, sessionId: string) {
    const { data, error } = await this.client
      .from("orders")
      .update({ stripe_checkout_session_id: sessionId })
      .eq("id", orderId)
      .eq("status", "pending")
      .is("stripe_checkout_session_id", null)
      .select()
      .maybeSingle();
    if (error || !data) throw new Error(`绑定 Stripe Checkout Session 失败：${error?.message ?? "订单状态已改变或 Session 已绑定。"}`);
    return data;
  }

  async updateStatus(orderId: string, currentStatus: OrderStatus, nextStatus: OrderStatus) {
    assertOrderStatusTransition(currentStatus, nextStatus);
    const { data, error } = await this.client.from("orders").update({ status: nextStatus }).eq("id", orderId).eq("status", currentStatus).select().maybeSingle();
    if (error || !data) throw new Error(`更新订单状态失败：${error?.message ?? "订单不存在或状态已改变。"}`);
    return data;
  }

  async transitionFromCheckout(orderId: string, nextStatus: "paid" | "failed"): Promise<"updated" | "unchanged"> {
    assertOrderStatusTransition("checkout_created", nextStatus);
    const { data, error } = await this.client
      .from("orders")
      .update({ status: nextStatus })
      .eq("id", orderId)
      .eq("status", "checkout_created")
      .select()
      .maybeSingle();
    if (error) throw new Error(`更新订单状态失败：${error.message}`);
    if (data) return "updated";

    const latest = await this.findById(orderId);
    if (latest) return "unchanged";
    throw new Error("更新订单状态失败：订单不存在。");
  }
}
