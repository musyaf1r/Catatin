import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import "./globals.css";

const ubuntu = Ubuntu({ weight: ["400", "500", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Catatain — Catatan usaha harian",
  description: "Dua angka penting untuk melihat kesehatan usahamu, setiap hari.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={ubuntu.className}>
      <body>{children}</body>
    </html>
  );
}