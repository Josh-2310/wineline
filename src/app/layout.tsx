import type { Metadata } from "next";
import { CartProvider } from "@/components/CartProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "WineLine — Rượu vang & rượu mạnh tuyển chọn",
  description:
    "Cửa hàng rượu vang, whisky, gin và rượu trái cây tuyển chọn. Thông tin minh bạch, đặt hàng nhanh, giao hàng cẩn thận.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-[#fafaf8] text-stone-900">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
