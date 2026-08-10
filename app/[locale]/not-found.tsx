import Link from "next/link";

export default function LocaleNotFound() {
  return <main style={{ display: "grid", minHeight: "100vh", placeContent: "center", padding: "2rem" }}><p>404</p><h1>页面未找到 / Page not found</h1><Link href="/en">Modulane</Link></main>;
}
