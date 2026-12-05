"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/client";

const LINKS = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/orders", label: "Duyệt đơn" },
  { href: "/admin/products", label: "Sản phẩm" },
  { href: "/admin/categories", label: "Danh mục" },
  { href: "/admin/customers", label: "Khách hàng" },
  { href: "/admin/revenue", label: "Doanh thu" },
];

export function AdminNav({ adminEmail }: { adminEmail: string | null }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="border border-stone-200 bg-white p-4">
      <div className="border-b border-stone-200 pb-3">
        <Link href="/admin" className="font-brand text-xl tracking-wide text-stone-900">
          Wineline Admin
        </Link>
        {adminEmail && (
          <p className="mt-0.5 truncate text-xs text-stone-500">{adminEmail}</p>
        )}
      </div>

      <nav aria-label="Điều hướng quản trị" className="mt-3 flex flex-col gap-1.5">
        {LINKS.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`border px-3 py-2 text-sm font-medium ${
                active
                  ? "border-[#722F37] bg-[#722F37] text-white shadow-xs"
                  : "border-transparent text-stone-700 hover:translate-x-0.5 hover:border-stone-200 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex flex-col gap-2 border-t border-stone-200 pt-4">
        <Link
          href="/"
          className="btn-secondary w-full py-2 text-center text-xs font-medium"
        >
          ← Về trang bán hàng
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="btn-secondary w-full py-2 text-xs font-medium"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
