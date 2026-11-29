"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createBrowserSupabase,
  isPublicSupabaseConfigured,
} from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isPublicSupabaseConfigured();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createBrowserSupabase();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("Email hoặc mật khẩu không đúng.");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("Không thể khởi tạo phiên đăng nhập.");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (!profile || profile.role !== "admin") {
        await supabase.auth.signOut();
        setError("Tài khoản này chưa được cấp quyền quản trị viên.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Không thể kết nối tới Supabase.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm border border-stone-200 bg-white p-7">
        <p className="text-xs uppercase tracking-widest text-stone-500">
          WineLite Admin
        </p>
        <h1 className="mt-2 text-xl font-semibold text-stone-900">
          Đăng nhập quản trị
        </h1>

        {!configured && (
          <div className="mt-4 border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            Chưa cấu hình biến môi trường Supabase trong <code>.env.local</code>.
            Xem <code>README.md</code> để kết nối dự án Supabase trước khi đăng
            nhập quản trị.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Email quản trị
            </label>
            <input
              type="email"
              required
              disabled={!configured}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@winelite.vn"
              className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm focus:border-stone-600 focus:outline-none disabled:bg-stone-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              disabled={!configured}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm focus:border-stone-600 focus:outline-none disabled:bg-stone-100"
            />
          </div>

          {error && (
            <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!configured || loading}
            className="w-full bg-[#722F37] py-2.5 text-sm font-medium text-white hover:bg-[#5c252c] disabled:opacity-60"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <div className="mt-5 border-t border-stone-200 pt-4 text-xs text-stone-500">
          <Link href="/" className="hover:text-stone-900">
            ← Quay lại trang bán hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
