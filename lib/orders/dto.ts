import type { OrderStatus } from "./domain";

export type OrderItemRecord = {
  display_name: string;
  line_total_amount: number;
  quantity: number;
};

export type CustomerOrderRecord = {
  created_at: string;
  currency: string;
  id: string;
  items: OrderItemRecord[];
  public_reference: string;
  status: OrderStatus;
  total_amount: number;
};

export type AdminOrderRecord = CustomerOrderRecord & {
  customer_email: string;
};

export type OrderItemDto = {
  amount: number;
  displayName: string;
  quantity: number;
};

export type CustomerOrderDto = {
  createdAt: string;
  currency: string;
  items: OrderItemDto[];
  publicReference: string;
  status: OrderStatus;
  totalAmount: number;
};

export type AdminOrderDto = CustomerOrderDto & {
  customer: string;
};

function mapItems(items: OrderItemRecord[]): OrderItemDto[] {
  return items.map((item) => ({
    amount: item.line_total_amount,
    displayName: item.display_name,
    quantity: item.quantity,
  }));
}

export function toCustomerOrderDto(record: CustomerOrderRecord): CustomerOrderDto {
  return {
    createdAt: record.created_at,
    currency: record.currency,
    items: mapItems(record.items),
    publicReference: record.public_reference,
    status: record.status,
    totalAmount: record.total_amount,
  };
}

function maskEmail(email: string) {
  const atIndex = email.indexOf("@");
  if (atIndex <= 0 || atIndex === email.length - 1) return "***";

  return `${email.slice(0, 1)}***${email.slice(atIndex)}`;
}

export function toAdminOrderDto(record: AdminOrderRecord): AdminOrderDto {
  return {
    ...toCustomerOrderDto(record),
    customer: maskEmail(record.customer_email),
  };
}
