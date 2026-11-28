import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import "./globals.css";

const ubuntu = Ubuntu({ weight: ["400", "500", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Catatin — Catatan usaha harian",
  description: "Dua angka penting untuk melihat kesehatan usahamu, setiap hari.",
  icons: { icon: "/logol.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${ubuntu.className} scroll-smooth motion-reduce:scroll-auto`}>
      <body className="min-h-screen bg-app-bg text-sm text-app-text [&_button]:cursor-pointer [&_button:disabled]:cursor-wait [&_button:disabled]:opacity-60 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-app-warning [&_button:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-app-warning [&_a:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-app-warning [&_input:focus-visible]:outline-offset-2">{children}</body>
    </html>
  );
}