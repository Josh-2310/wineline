"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/PasswordInput";
import {
  INPUT_LIMITS,
  validateEmail,
  validateUsername,
} from "@/lib/domain";
import { isPublicSupabaseConfigured } from "@/lib/supabase/client";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forbiddenError = searchParams.get("error") === "forbidden";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [error, setError] = useState<string | null>(
    forbiddenError ? "Tài khoản hiện tại không có quyền quản trị viên." : null
  );
  const [loading, setLoading] = useState(false);

  const configured = isPublicSupabaseConfigured();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = identifier.trim();
    const nextErrors: { identifier?: string; password?: string } = {};

    if (!trimmed) {
      nextErrors.identifier = "Vui lòng nhập tên đăng nhập hoặc email quản trị.";
    } else if (trimmed.includes("@")) {
      const emailErr = validateEmail(trimmed);
      if (emailErr) nextErrors.identifier = emailErr;
    } else {
      const userErr = validateUsername(trimmed);
      if (userErr) nextErrors.identifier = userErr;
    }

    if (!password) {
      nextErrors.password = "Vui lòng nhập mật khẩu.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: trimmed,
          password,
          requireAdmin: true,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setError(body.error ?? "Đăng nhập quản trị thất bại.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Không thể kết nối tới máy chủ.");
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
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-login-id"
              className="block text-xs font-medium text-stone-700"
            >
              Tên đăng nhập hoặc Email quản trị *
            </label>
            <input
              id="admin-login-id"
              type="text"
              disabled={!configured}
              maxLength={INPUT_LIMITS.emailMax}
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setFieldErrors((p) => ({ ...p, identifier: undefined }));
              }}
              placeholder="admin@winelite.vn"
              className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none disabled:bg-stone-100 ${
                fieldErrors.identifier
                  ? "border-red-500"
                  : "border-stone-300 focus:border-stone-600"
              }`}
            />
            {fieldErrors.identifier && (
              <p className="mt-1 text-xs text-red-700">
                {fieldErrors.identifier}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="admin-login-pw"
              className="block text-xs font-medium text-stone-700"
            >
              Mật khẩu *
            </label>
            <PasswordInput
              id="admin-login-pw"
              disabled={!configured}
              value={password}
              maxLength={INPUT_LIMITS.passwordMax}
              autoComplete="current-password"
              hasError={Boolean(fieldErrors.password)}
              onChange={(val) => {
                setPassword(val);
                setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
            />
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-red-700">
                {fieldErrors.password}
              </p>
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

        <div className="mt-5 border-t border-stone-200 pt-4 text-xs text-stone-500">
          <Link href="/" className="hover:text-stone-900">
            ← Quay lại trang bán hàng
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-stone-500">
          Đang tải...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
