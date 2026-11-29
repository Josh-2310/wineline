"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createBrowserSupabase,
  isPublicSupabaseConfigured,
} from "@/lib/supabase/client";
import { validateEmail } from "@/lib/domain";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isPublicSupabaseConfigured();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const nextErrors: { email?: string; password?: string } = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (!password) nextErrors.password = "Vui lòng nhập mật khẩu.";

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);

    try {
      const supabase = createBrowserSupabase();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("Email hoặc mật khẩu chưa đúng, hoặc tài khoản chưa xác nhận email.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="border border-stone-200 bg-white p-7">
        <p className="text-xs uppercase tracking-widest text-stone-500">
          Tài khoản WineLite
        </p>
        <h1 className="mt-2 text-xl font-semibold text-stone-900">Đăng nhập</h1>
        <p className="mt-1 text-sm text-stone-600">
          Đăng nhập để quản lý thông tin mua hàng nhanh hơn.
        </p>

        {!configured && (
          <p className="mt-4 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Chưa cấu hình biến môi trường Supabase trong <code>.env.local</code>.
          </p>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Email *
            </label>
            <input
              type="email"
              disabled={!configured}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="ban@example.com"
              className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none disabled:bg-stone-100 ${
                fieldErrors.email
                  ? "border-red-500"
                  : "border-stone-300 focus:border-stone-600"
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700">
              Mật khẩu *
            </label>
            <input
              type="password"
              disabled={!configured}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
              className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none disabled:bg-stone-100 ${
                fieldErrors.password
                  ? "border-red-500"
                  : "border-stone-300 focus:border-stone-600"
              }`}
            />
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.password}</p>
            )}
          </div>

          {error && (
            <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!configured || loading}
            className="btn-primary w-full py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <p className="mt-5 border-t border-stone-200 pt-4 text-xs text-stone-600">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="font-medium text-[#722F37] hover:underline">
            Đăng ký tài khoản
          </Link>
        </p>
      </div>
    </div>
  );
}
