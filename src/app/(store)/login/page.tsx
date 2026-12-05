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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") ?? "/";
  const nextPath = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isPublicSupabaseConfigured();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = identifier.trim();
    const nextErrors: { identifier?: string; password?: string } = {};

    if (!trimmed) {
      nextErrors.identifier = "Vui lòng nhập tên đăng nhập hoặc email.";
    } else if (trimmed.includes("@")) {
      const emailErr = validateEmail(trimmed);
      if (emailErr) nextErrors.identifier = emailErr;
    } else {
      const userErr = validateUsername(trimmed);
      if (userErr) nextErrors.identifier = userErr;
    }

    if (!password) {
      nextErrors.password = "Vui lòng nhập mật khẩu.";
    } else if (password.length > INPUT_LIMITS.passwordMax) {
      nextErrors.password = `Mật khẩu tối đa ${INPUT_LIMITS.passwordMax} ký tự.`;
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: trimmed, password }),
      });
      const body = await res.json();
      if (!res.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setError(body.error ?? "Không thể đăng nhập.");
        return;
      }

      router.push(nextPath);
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
          Tài khoản WineLine
        </p>
        <h1 className="mt-2 text-xl font-semibold text-stone-900">Đăng nhập</h1>
        <p className="mt-1 text-sm text-stone-600">
          {nextPath === "/checkout"
            ? "Vui lòng đăng nhập để tiếp tục thanh toán đơn hàng."
            : "Đăng nhập bằng tên đăng nhập hoặc email của bạn."}
        </p>

        {!configured && (
          <p className="mt-4 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Chưa cấu hình biến môi trường Supabase trong <code>.env.local</code>.
          </p>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-identifier"
              className="block text-xs font-medium text-stone-700"
            >
              Tên đăng nhập hoặc Email *
            </label>
            <input
              id="login-identifier"
              type="text"
              disabled={!configured}
              maxLength={INPUT_LIMITS.emailMax}
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setFieldErrors((p) => ({ ...p, identifier: undefined }));
              }}
              placeholder="ten_dang_nhap hoặc ban@example.com"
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
              htmlFor="login-password"
              className="block text-xs font-medium text-stone-700"
            >
              Mật khẩu *
            </label>
            <PasswordInput
              id="login-password"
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

        <p className="mt-5 border-t border-stone-200 pt-4 text-xs text-stone-600">
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="font-medium text-[#722F37] hover:underline"
          >
            Đăng ký tài khoản
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-14 text-sm text-stone-500 sm:px-6">
          Đang tải...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
