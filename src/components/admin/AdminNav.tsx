"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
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

  useEffect(() => {
    const remaining = LINKS.map((l) => l.href).filter(
      (href) => href !== pathname
    );
    const timers = remaining.map((href, idx) =>
      setTimeout(() => {
        router.prefetch(href);
      }, 900 + idx * 350)
    );
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [pathname, router]);

  async function handleLogout() {
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="well grained p-5">
      <div className="border-b border-rule pb-4">
        <Link
          href="/admin"
          prefetch={false}
          className="wordmark text-xl text-ink decoration-accent decoration-1 underline-offset-4 hover:underline"
        >
          Wineline
        </Link>
        {adminEmail && (
          <p className="mt-1 truncate text-xs text-muted">{adminEmail}</p>
        )}
      </div>

      <nav
        aria-label="Điều hướng quản trị"
        className="mt-4 flex flex-col gap-1.5"
      >
        {LINKS.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className={`rounded-pill px-4 py-2.5 text-sm font-medium transition-colors duration-150 ${
                active
                  ? "bg-accent text-accent-ink"
                  : "text-ink-2 hover:bg-paper-3 hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-5 flex flex-col gap-2.5 border-t border-rule pt-4">
        <Link
          href="/"
          prefetch={false}
          className="btn-secondary btn-compact w-full"
        >
          Về trang bán hàng
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="btn-secondary btn-compact w-full"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
