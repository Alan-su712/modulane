import Link from "next/link";

export default function NotFound() {
  return <main style={{ display: "grid", minHeight: "100vh", placeContent: "center", padding: "2rem" }}><p>404</p><h1>Page not found</h1><Link href="/en">Back to Modulane</Link></main>;
}
