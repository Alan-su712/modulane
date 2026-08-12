import type { Metadata } from "next";

import { CartProvider } from "../features/cart/CartProvider";
import { ThemeProvider } from "../components/theme/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://modulane.example"),
  title: { default: "Modulane", template: "%s · Modulane" },
  description: "Digital building blocks for modern SaaS products.",
  openGraph: { type: "website", siteName: "Modulane" },
};

// 首屏前设置 data-theme，避免主题闪烁；只读取已保存偏好，不输出任何环境变量或凭据。
const themeInitScript = `(function(){try{var s=localStorage.getItem("modulane-theme-v1");var d=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=d;}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html data-scroll-behavior="smooth" lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <ThemeProvider><CartProvider>{children}</CartProvider></ThemeProvider>
      </body>
    </html>
  );
}
