import Link from "next/link";

export default function Forbidden() {
  return <main style={{ display: "grid", minHeight: "100vh", placeContent: "center", gap: "0.8rem", padding: "2rem", background: "var(--canvas)" }}><p>403 / Admin</p><h1>Forbidden / 无权访问</h1><p>当前 Supabase Auth 用户没有 Demo Admin 权限。</p><Link href="/en">返回首页 / Return home</Link></main>;
}
