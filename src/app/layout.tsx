import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TradeSync AI | GIFT City IFSC Risk Oracle & Syndication Terminal",
  description:
    "Institutional DeepTech 6-Point Proof-of-Trade Risk Oracle and Secondary Trade Syndication Exchange for GIFT City IBUs and Global Institutional Investors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#020617] text-slate-50 antialiased selection:bg-emerald-500/25 selection:text-emerald-100">
        {children}
      </body>
    </html>
  );
}
