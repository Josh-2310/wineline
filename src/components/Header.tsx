"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "./CartProvider";

const NAV_LINKS = [
  { href: "/", label: "Trang chủ", category: null },
  { href: "/menu", label: "Kệ rượu", category: "" },
  { href: "/menu?category=vang-do", label: "Vang đỏ", category: "vang-do" },
  { href: "/menu?category=vang-trang", label: "Vang trắng", category: "vang-trang" },
  { href: "/menu?category=whisky", label: "Whisky", category: "whisky" },
  { href: "/menu?category=gin", label: "Gin", category: "gin" },
  { href: "/menu?category=ruou-trai-cay", label: "Rượu trái cây", category: "ruou-trai-cay" },
];

function HeaderInner() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";
  const { count, ready, user } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const targets = ["/", "/menu", "/support", "/cart"].filter(
      (href) => href !== pathname
    );
    const timers = targets.map((href, idx) =>
      setTimeout(() => {
        router.prefetch(href);
      }, 900 + idx * 300)
    );
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [pathname, router]);

  const iconBtnBase =
    "relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill border text-ink-2 transition-colors duration-150 hover:bg-paper-3 hover:text-ink active:translate-y-px";

  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-rule bg-paper">
      <div className="container flex min-h-[72px] items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            aria-label="Trang chủ Wineline"
            className="wordmark text-2xl text-ink decoration-accent decoration-1 underline-offset-4 hover:underline"
          >
            Wineline
          </Link>

          <nav aria-label="Danh mục rượu" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.category === null
                  ? pathname === "/"
                  : item.category === ""
                    ? pathname === "/menu" && !activeCategory
                    : pathname === "/menu" && activeCategory === item.category;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  className={`nav-link py-1 ${active ? "nav-link-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/support"
            title="Hỗ trợ khách hàng"
            aria-label="Hỗ trợ khách hàng"
            className={`${iconBtnBase} ${
              pathname.startsWith("/support")
                ? "border-ink-2 bg-paper-2 text-ink"
                : "border-rule"
            }`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </Link>

          <Link
            href="/cart"
            title="Giỏ hàng"
            aria-label={`Giỏ hàng (${ready ? count : 0} sản phẩm)`}
            className={`${iconBtnBase} ${
              pathname.startsWith("/cart")
                ? "border-ink-2 bg-paper-2 text-ink"
                : "border-rule"
            }`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            {ready && count > 0 && (
              <span
                key={count}
                className="tabular-nums absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-pill bg-accent px-1.5 text-xs font-semibold text-accent-ink"
              >
                {count}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            title={
              user ? `Tài khoản: ${user.fullName}` : "Đăng nhập hoặc đăng ký"
            }
            aria-label={user ? "Thông tin tài khoản" : "Đăng nhập tài khoản"}
            className={`${iconBtnBase} ${
              pathname.startsWith("/account") ||
              pathname.startsWith("/login") ||
              pathname.startsWith("/register") ||
              Boolean(user)
                ? "border-ink-2 bg-paper-2 text-ink"
                : "border-rule"
            }`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </Link>

          {user?.isAdmin && (
            <Link
              href="/admin"
              className="btn-secondary btn-compact hidden sm:inline-flex"
            >
              Quản trị
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Mở menu điều hướng"
            className="btn-secondary btn-compact lg:hidden"
          >
            {menuOpen ? "Đóng" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Menu di động"
          className="border-t border-rule bg-paper-2 py-4 lg:hidden"
        >
          <div className="container flex flex-col gap-3 text-base">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-1 text-ink-2 transition-colors duration-150 hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={user ? "/account" : "/login"}
              onClick={() => setMenuOpen(false)}
              className="py-1 text-ink-2 transition-colors duration-150 hover:text-ink"
            >
              {user ? `Tài khoản (${user.fullName})` : "Đăng nhập hoặc đăng ký"}
            </Link>
            {user?.isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="py-1 font-medium text-ink"
              >
                Quản trị viên
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

export function Header() {
  return (
    <Suspense fallback={<div className="h-[73px] border-b border-rule bg-paper" />}>
      <HeaderInner />
    </Suspense>
  );
}
