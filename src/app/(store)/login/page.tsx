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
    <div className="container py-14 lg:py-20">
      <div className="well grained mx-auto max-w-md p-8 sm:p-10">
        <h1 className="text-3xl text-ink">Đăng nhập</h1>
        <p className="mt-2 text-sm text-ink-2">
          {nextPath === "/checkout"
            ? "Đăng nhập để tiếp tục hoàn tất đơn rượu của bạn."
            : "Nhập tên đăng nhập hoặc địa chỉ email đã đăng ký."}
        </p>

        {!configured && (
          <p className="mt-5 rounded-card bg-paper-3 p-4 text-xs text-ink-2">
            Chưa cấu hình biến môi trường Supabase trong <code>.env.local</code>.
          </p>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="login-identifier"
              className="block text-sm font-medium text-ink-2"
            >
              Tên đăng nhập hoặc Email *
            </label>
            <input
              id="login-identifier"
              type="text"
              disabled={!configured}
              maxLength={INPUT_LIMITS.emailMax}
              autoComplete="username"
              aria-invalid={Boolean(fieldErrors.identifier) || undefined}
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setFieldErrors((p) => ({ ...p, identifier: undefined }));
              }}
              placeholder="ten_dang_nhap hoặc ban@example.com"
              className={`field mt-2 text-sm ${
                fieldErrors.identifier ? "field-error" : ""
              }`}
            />
            {fieldErrors.identifier && (
              <p className="field-help field-help-error">
                {fieldErrors.identifier}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-ink-2"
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
              <p className="field-help field-help-error">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {error && (
            <p className="rounded-card bg-error-surface px-4 py-3 text-sm text-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!configured || loading}
            aria-busy={loading}
            className="btn-primary w-full"
          >
            {loading ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>

        <p className="mt-6 border-t border-rule pt-5 text-sm text-muted">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="cellar-link font-medium">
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
        <div className="container py-14 text-sm text-muted">Đang tải…</div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
