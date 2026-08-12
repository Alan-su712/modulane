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

  async updateStatus(orderId: string, currentStatus: OrderStatus, nextStatus: OrderStatus) {
    assertOrderStatusTransition(currentStatus, nextStatus);
    const { data, error } = await this.client.from("orders").update({ status: nextStatus }).eq("id", orderId).eq("status", currentStatus).select().maybeSingle();
    if (error || !data) throw new Error(`更新订单状态失败：${error?.message ?? "订单不存在或状态已改变。"}`);
    return data;
  }
}
