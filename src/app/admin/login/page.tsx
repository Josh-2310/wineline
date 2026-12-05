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
      nextErrors.identifier =
        "Vui lòng nhập tên đăng nhập hoặc email quản trị.";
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
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="well grained w-full max-w-md p-8 sm:p-10">
        <p className="wordmark text-xl text-muted">Wineline</p>
        <h1 className="mt-3 text-3xl text-ink">Đăng nhập quản trị</h1>

        {!configured && (
          <div className="mt-5 rounded-card bg-paper-3 p-4 text-xs leading-relaxed text-ink-2">
            Chưa cấu hình biến môi trường Supabase trong <code>.env.local</code>.
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="admin-login-id"
              className="block text-sm font-medium text-ink-2"
            >
              Tên đăng nhập hoặc Email quản trị *
            </label>
            <input
              id="admin-login-id"
              type="text"
              disabled={!configured}
              maxLength={INPUT_LIMITS.emailMax}
              aria-invalid={Boolean(fieldErrors.identifier) || undefined}
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setFieldErrors((p) => ({ ...p, identifier: undefined }));
              }}
              placeholder="admin@wineline.vn"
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
              htmlFor="admin-login-pw"
              className="block text-sm font-medium text-ink-2"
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

        <div className="mt-6 border-t border-rule pt-5 text-sm">
          <Link href="/" className="cellar-link text-muted">
            Quay lại trang bán hàng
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
        <div className="flex min-h-screen items-center justify-center bg-paper text-sm text-muted">
          Đang tải…
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
