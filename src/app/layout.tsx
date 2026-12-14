import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chess Arena — Ikki kishilik shaxmat",
  description:
    "Bitta qurilmada ikki kishi o'ynaydigan professional shaxmat sayti. 10 daqiqalik vaqt nazorati.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uz">
      <body className="min-h-screen bg-[#101418] font-sans text-[#eef2f5] antialiased">
        {children}
      </body>
    </html>
  );
}
