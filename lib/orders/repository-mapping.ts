import type { Database } from "../supabase/database";
import type { OrderDraft } from "./domain";

export function mapDraftToCreateOrderArgs(draft: OrderDraft): Database["public"]["Functions"]["create_order_with_items"]["Args"] {
  return {
    p_currency: draft.currency,
    p_customer_email: draft.customerEmail,
    p_items: draft.items.map((item) => ({
      display_name: item.displayName,
      line_total_amount: item.lineTotalAmount,
      product_key: item.productKey,
      quantity: item.quantity,
      unit_amount: item.unitAmount,
    })),
    p_locale: draft.locale,
    p_public_reference: draft.publicReference,
    p_status: draft.status,
    p_subtotal_amount: draft.subtotalAmount,
    p_total_amount: draft.totalAmount,
  };
}
