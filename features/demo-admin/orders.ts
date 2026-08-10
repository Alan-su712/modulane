import type { ProductSlug } from "../../lib/catalog/types";

export type OrderStatus = "paid" | "delivered" | "pending" | "delivery-issue";

export type OrderDemo = {
  id: string;
  customer: string;
  email: string;
  product: ProductSlug;
  date: string;
  total: number;
  status: OrderStatus;
};

export const orders: OrderDemo[] = [
  { id: "ORD-1042", customer: "Lumen Studio", email: "a***@example.com", product: "all-access-bundle", date: "2026-08-08", total: 249, status: "paid" },
  { id: "ORD-1041", customer: "Northline", email: "m***@example.com", product: "metric-dashboard", date: "2026-08-06", total: 79, status: "delivered" },
  { id: "ORD-1040", customer: "Fieldcraft", email: "l***@example.com", product: "admin-workspace", date: "2026-08-04", total: 79, status: "pending" },
  { id: "ORD-1039", customer: "Prism Works", email: "r***@example.com", product: "fintech-launch", date: "2026-08-01", total: 69, status: "delivery-issue" },
  { id: "ORD-1038", customer: "Plainform", email: "j***@example.com", product: "ai-startup-kit", date: "2026-07-30", total: 69, status: "delivered" },
  { id: "ORD-1037", customer: "Bitline", email: "e***@example.com", product: "developer-tool-kit", date: "2026-07-28", total: 59, status: "paid" },
];

export function filterOrders(query: string, status: OrderStatus | "all"): OrderDemo[] {
  const term = query.trim().toLowerCase();

  return orders.filter((order) => {
    const matchesStatus = status === "all" || order.status === status;
    const matchesTerm = !term || `${order.id} ${order.customer} ${order.email}`.toLowerCase().includes(term);

    return matchesStatus && matchesTerm;
  });
}

export function sortOrders(order: "date-desc" | "amount-desc"): OrderDemo[] {
  return [...orders].sort((first, second) =>
    order === "amount-desc" ? second.total - first.total : second.date.localeCompare(first.date),
  );
}
