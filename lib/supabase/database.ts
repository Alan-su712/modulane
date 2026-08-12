// 由 `npx supabase gen types typescript --project-id ouopfiisrlxoawbbuhak --schema public` 生成。

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      order_items: {
        Row: {
          created_at: string;
          display_name: string;
          id: string;
          line_total_amount: number;
          order_id: string;
          product_key: string;
          quantity: number;
          unit_amount: number;
        };
        Insert: {
          created_at?: string;
          display_name: string;
          id?: string;
          line_total_amount: number;
          order_id: string;
          product_key: string;
          quantity: number;
          unit_amount: number;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          id?: string;
          line_total_amount?: number;
          order_id?: string;
          product_key?: string;
          quantity?: number;
          unit_amount?: number;
        };
        Relationships: [{
          foreignKeyName: "order_items_order_id_fkey";
          columns: ["order_id"];
          isOneToOne: false;
          referencedRelation: "orders";
          referencedColumns: ["id"];
        }];
      };
      orders: {
        Row: {
          created_at: string;
          currency: string;
          customer_email: string;
          id: string;
          locale: string;
          public_reference: string;
          status: Database["public"]["Enums"]["order_status"];
          stripe_checkout_session_id: string | null;
          subtotal_amount: number;
          total_amount: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          currency: string;
          customer_email: string;
          id?: string;
          locale: string;
          public_reference: string;
          status?: Database["public"]["Enums"]["order_status"];
          stripe_checkout_session_id?: string | null;
          subtotal_amount: number;
          total_amount: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          currency?: string;
          customer_email?: string;
          id?: string;
          locale?: string;
          public_reference?: string;
          status?: Database["public"]["Enums"]["order_status"];
          stripe_checkout_session_id?: string | null;
          subtotal_amount?: number;
          total_amount?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      create_order_with_items: {
        Args: {
          p_currency: string;
          p_customer_email: string;
          p_items: Json;
          p_locale: string;
          p_public_reference: string;
          p_status: Database["public"]["Enums"]["order_status"];
          p_subtotal_amount: number;
          p_total_amount: number;
        };
        Returns: {
          created_at: string;
          currency: string;
          customer_email: string;
          id: string;
          locale: string;
          public_reference: string;
          status: Database["public"]["Enums"]["order_status"];
          stripe_checkout_session_id: string | null;
          subtotal_amount: number;
          total_amount: number;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "orders";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
    };
    Enums: {
      order_status:
        | "pending"
        | "checkout_created"
        | "paid"
        | "delivery_pending"
        | "delivered"
        | "failed"
        | "cancelled";
    };
    CompositeTypes: { [_ in never]: never };
  };
};
