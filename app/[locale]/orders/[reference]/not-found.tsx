import Link from "next/link";

export default function OrderStatusNotFound() {
  return <main style={{ display: "grid", minHeight: "100vh", placeContent: "center", gap: "0.75rem", padding: "2rem" }}><p>404</p><h1>Order not found / 未找到订单</h1><Link href="/en">Back to Modulane / 返回 Modulane</Link></main>;
}
