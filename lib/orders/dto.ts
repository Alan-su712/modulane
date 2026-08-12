import { getProduct, products } from "../catalog/products";
import type { Locale } from "../i18n/locales";
import type { OrderStatus } from "./domain";

export type OrderItemRecord = {
  product_key?: string | null;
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

const productNameAliases = new Map(
  products.flatMap((product) => Object.values(product.name).map((name) => [name.trim().toLocaleLowerCase(), product.slug] as const)),
);

function resolveProductSlug(productKey: string | null | undefined, displayName: string) {
  const stableProduct = productKey ? getProduct(productKey) : undefined;
  if (stableProduct) return stableProduct.slug;
  return productNameAliases.get(displayName.trim().toLocaleLowerCase());
}

export function getLocalizedProductDisplayName({ productKey, displayName }: { productKey?: string | null; displayName: string }, locale: Locale) {
  const slug = resolveProductSlug(productKey, displayName);
  return slug ? getProduct(slug)?.name[locale] ?? displayName : displayName;
}

function mapItems(items: OrderItemRecord[], locale: Locale): OrderItemDto[] {
  return items.map((item) => ({
    amount: item.line_total_amount,
    displayName: getLocalizedProductDisplayName({ displayName: item.display_name, productKey: item.product_key }, locale),
    quantity: item.quantity,
  }));
}

export function toCustomerOrderDto(record: CustomerOrderRecord, locale: Locale = "en"): CustomerOrderDto {
  return {
    createdAt: record.created_at,
    currency: record.currency,
    items: mapItems(record.items, locale),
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

export function toAdminOrderDto(record: AdminOrderRecord, locale: Locale = "en"): AdminOrderDto {
  return {
    ...toCustomerOrderDto(record, locale),
    customer: maskEmail(record.customer_email),
  };
}
