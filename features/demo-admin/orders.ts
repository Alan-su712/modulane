import type { AdminOrderDto } from "../../lib/orders/dto";
import type { OrderStatus } from "../../lib/orders/domain";

export type AdminOrder = AdminOrderDto;
export type AdminOrderStatus = OrderStatus | "all";
export type AdminOrderSort = "date-desc" | "amount-desc";

export function filterOrders(orders: AdminOrder[], query: string, status: AdminOrderStatus): AdminOrder[] {
  const term = query.trim().toLowerCase();

  return orders.filter((order) => {
    const matchesStatus = status === "all" || order.status === status;
    const searchable = `${order.publicReference} ${order.customer} ${order.items.map((item) => item.displayName).join(" ")}`.toLowerCase();
    const matchesTerm = !term || searchable.includes(term);

    return matchesStatus && matchesTerm;
  });
}

export function sortOrders(orders: AdminOrder[], sort: AdminOrderSort): AdminOrder[] {
  return [...orders].sort((first, second) => sort === "amount-desc"
    ? second.totalAmount - first.totalAmount || first.customer.localeCompare(second.customer)
    : second.createdAt.localeCompare(first.createdAt));
}
