import type { Metadata } from "next";
import Header from "@/components/sites/aig/Header";
import Footer from "@/components/sites/aig/Footer";
import "./globals.css";

export const metadata: Metadata = { title: { default: "Asia Ingredients Group", template: "%s | AIG" }, description: "Tập đoàn Nguyên liệu Á Châu AIG cung cấp các giải pháp nguyên liệu toàn diện." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" />
      </head>
      <body suppressHydrationWarning><Header /><main>{children}</main><Footer /></body>
    </html>
  );
}
