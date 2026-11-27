import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TradeSync AI | GIFT City ITFS Risk Oracle & Syndication Platform",
  description:
    "Institutional DeepTech Proof-of-Trade Risk Oracle and Cross-Border Invoice Syndication Infrastructure for GIFT City IBUs and Global Investors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-[#0B162C] antialiased selection:bg-emerald-500/20 selection:text-[#0B162C]">
        {children}
      </body>
    </html>
  );
}
