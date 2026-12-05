"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import {
  createBrowserSupabase,
  isPublicSupabaseConfigured,
} from "@/lib/supabase/client";

const NAV_LINKS = [
  { href: "/", label: "Trang chủ", category: null },
  { href: "/menu", label: "Menu rượu", category: "" },
  { href: "/menu?category=vang-do", label: "Vang đỏ", category: "vang-do" },
  { href: "/menu?category=vang-trang", label: "Vang trắng", category: "vang-trang" },
  { href: "/menu?category=whisky", label: "Whisky", category: "whisky" },
  { href: "/menu?category=gin", label: "Gin", category: "gin" },
  { href: "/menu?category=ruou-trai-cay", label: "Rượu trái cây", category: "ruou-trai-cay" },
];

interface AuthSummary {
  fullName: string;
  isAdmin: boolean;
}

function HeaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";
  const { count, ready } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthSummary | null>(null);

  useEffect(() => {
    if (!isPublicSupabaseConfigured()) return;
    const supabase = createBrowserSupabase();

    async function loadUser() {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        setUser(null);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", authUser.id)
        .single();

      setUser({
        fullName:
          profile?.full_name ||
          (authUser.user_metadata?.full_name as string | undefined) ||
          authUser.email?.split("@")[0] ||
          "Tài khoản",
        isAdmin: profile?.role === "admin",
      });
    }

    loadUser();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const iconBtnClass =
    "relative inline-flex h-9 w-9 items-center justify-center border border-stone-200 bg-white text-stone-700 hover:-translate-y-0.5 hover:border-[#722F37]/60 hover:bg-stone-50 hover:text-[#722F37] hover:shadow-xs active:scale-95";

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#fafaf8]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="font-brand text-2xl tracking-wide text-stone-900 hover:text-[#722F37]"
          >
            Wineline
          </Link>

          <nav className="hidden items-center gap-5 lg:flex">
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
                  className={`nav-link whitespace-nowrap py-0.5 text-sm ${
                    active
                      ? "nav-link-active font-medium text-[#722F37]"
                      : "text-stone-600 hover:text-stone-950"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right icon controls: Support, Cart, Account */}
        <div className="flex items-center gap-2">
          <Link
            href="/support"
            title="Hỗ trợ & FAQ"
            aria-label="Hỗ trợ khách hàng"
            className={`${iconBtnClass} ${
              pathname.startsWith("/support")
                ? "border-[#722F37] text-[#722F37]"
                : ""
            }`}
          >
            <svg
              width="18"
              height="18"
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
            className={`${iconBtnClass} ${
              pathname.startsWith("/cart")
                ? "border-[#722F37] text-[#722F37]"
                : ""
            }`}
          >
            <svg
              width="18"
              height="18"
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
                className="animate-pop absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center bg-[#722F37] px-1 text-[10px] font-medium text-white tabular-nums"
              >
                {count}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            title={
              user ? `Tài khoản: ${user.fullName}` : "Đăng nhập / Đăng ký"
            }
            aria-label={user ? "Thông tin tài khoản" : "Đăng nhập tài khoản"}
            className={`${iconBtnClass} ${
              pathname.startsWith("/account") ||
              pathname.startsWith("/login") ||
              pathname.startsWith("/register")
                ? "border-[#722F37] text-[#722F37]"
                : ""
            }`}
          >
            <svg
              width="18"
              height="18"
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
            {user && (
              <span
                className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-[#722F37]"
                aria-hidden="true"
              />
            )}
          </Link>

          {user?.isAdmin && (
            <Link
              href="/admin"
              className="btn-secondary hidden h-9 items-center px-3 text-xs font-medium sm:inline-flex"
            >
              Quản trị
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Mở menu điều hướng"
            className="btn-secondary h-9 px-2.5 text-xs font-medium lg:hidden"
          >
            {menuOpen ? "Đóng" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="animate-fade-in border-t border-stone-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3 text-sm">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="text-stone-700 hover:text-[#722F37]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={user ? "/account" : "/login"}
              onClick={() => setMenuOpen(false)}
              className="text-stone-700 hover:text-[#722F37]"
            >
              {user ? `Tài khoản (${user.fullName})` : "Đăng nhập / Đăng ký"}
            </Link>
            {user?.isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="font-medium text-[#722F37]"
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
    <Suspense fallback={<div className="h-[61px] border-b border-stone-200 bg-[#fafaf8]" />}>
      <HeaderInner />
    </Suspense>
  );
}
