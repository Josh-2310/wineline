import type { Metadata } from "next";
import { CartProvider } from "@/components/CartProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "WineLine — Rượu vang & rượu mạnh tuyển chọn",
  description:
    "Cửa hàng rượu vang, whisky, gin và rượu trái cây tuyển chọn. Thông tin minh bạch, đặt hàng nhanh, giao hàng cẩn thận.",
};

const supabaseOrigin = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
      : null;
  } catch {
    return null;
  }
})();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <head>
        <link
          rel="preload"
          href="/fonts/Kinetic%20Bravely.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        {supabaseOrigin && <link rel="preconnect" href={supabaseOrigin} />}
      </head>
      <body className="min-h-screen bg-[#fafaf8] text-stone-900">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
