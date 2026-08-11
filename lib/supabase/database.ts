import type { OrderStatus } from "../orders/domain";

type OrderRow = {
  id: string;
  public_reference: string;
  status: OrderStatus;
  currency: string;
  subtotal_amount: number;
  total_amount: number;
  customer_email: string;
  locale: string;
  created_at: string;
  updated_at: string;
};

type OrderItemRow = {
  id: string;
  order_id: string;
  product_key: string;
  display_name: string;
  quantity: number;
  unit_amount: number;
  line_total_amount: number;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      orders: {
        Row: OrderRow;
        Insert: Omit<OrderRow, "id" | "created_at" | "updated_at"> & Partial<Pick<OrderRow, "id" | "created_at" | "updated_at">>;
        Update: Partial<Omit<OrderRow, "id" | "created_at">>;
        Relationships: [];
      };
      order_items: {
        Row: OrderItemRow;
        Insert: Omit<OrderItemRow, "id" | "created_at"> & Partial<Pick<OrderItemRow, "id" | "created_at">>;
        Update: Partial<Omit<OrderItemRow, "id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_order_with_items: {
        Args: {
          p_public_reference: string;
          p_status: OrderStatus;
          p_currency: string;
          p_subtotal_amount: number;
          p_total_amount: number;
          p_customer_email: string;
          p_locale: string;
          p_items: Array<{
            product_key: string;
            display_name: string;
            quantity: number;
            unit_amount: number;
            line_total_amount: number;
          }>;
        };
        Returns: OrderRow[];
      };
    };
    Enums: { order_status: OrderStatus };
    CompositeTypes: Record<string, never>;
  };
};
