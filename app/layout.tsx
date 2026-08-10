import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://modulane.example"),
  title: { default: "Modulane", template: "%s · Modulane" },
  description: "Digital building blocks for modern SaaS products.",
  openGraph: { type: "website", siteName: "Modulane" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html data-scroll-behavior="smooth" lang="en"><body>{children}</body></html>;
}
