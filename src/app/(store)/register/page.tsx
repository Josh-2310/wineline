"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/PasswordInput";
import {
  INPUT_LIMITS,
  inspectPassword,
  validateEmail,
  validateFullName,
  validateStrongPassword,
  validateUsername,
} from "@/lib/domain";
import { isPublicSupabaseConfigured } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    full_name?: string;
    username?: string;
    email?: string;
    password?: string;
    confirm_password?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isPublicSupabaseConfigured();
  const pwRules = inspectPassword(password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const nextErrors: {
      full_name?: string;
      username?: string;
      email?: string;
      password?: string;
      confirm_password?: string;
    } = {};

    const nameErr = validateFullName(fullName);
    if (nameErr) nextErrors.full_name = nameErr;

    const userErr = validateUsername(username);
    if (userErr) nextErrors.username = userErr;

    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;

    const pwErr = validateStrongPassword(password);
    if (pwErr) nextErrors.password = pwErr;

    if (password !== confirmPassword) {
      nextErrors.confirm_password = "Mật khẩu xác nhận không khớp.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          username,
          email,
          password,
          confirm_password: confirmPassword,
        }),
      });
      const body = await res.json();

      if (!res.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setError(body.error ?? "Không thể đăng ký tài khoản.");
        return;
      }

      if (body.hasSession) {
        router.push("/");
        router.refresh();
        return;
      }

      setNotice(
        "Đăng ký thành công. Vui lòng kiểm tra hộp thư để xác nhận email trước khi đăng nhập."
      );
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-14 lg:py-20">
      <div className="well grained mx-auto max-w-lg p-8 sm:p-10">
        <h1 className="text-3xl text-ink">Đăng ký tài khoản</h1>
        <p className="mt-2 text-sm text-ink-2">
          Dành cho khách hàng từ đủ 18 tuổi trở lên.
        </p>

        {!configured && (
          <p className="mt-5 rounded-card bg-paper-3 p-4 text-xs text-ink-2">
            Chưa cấu hình biến môi trường Supabase trong <code>.env.local</code>.
          </p>
        )}

        {notice ? (
          <div className="mt-6 space-y-5">
            <p className="rounded-card bg-paper-3 p-4 text-sm text-ink">
              {notice}
            </p>
            <Link href="/login" className="btn-primary w-full">
              Chuyển tới trang đăng nhập
            </Link>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-sm font-medium text-ink-2"
              >
                Họ và tên * ({fullName.length}/{INPUT_LIMITS.fullNameMax})
              </label>
              <input
                id="reg-fullname"
                type="text"
                disabled={!configured}
                maxLength={INPUT_LIMITS.fullNameMax}
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.full_name) || undefined}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setFieldErrors((p) => ({ ...p, full_name: undefined }));
                }}
                placeholder="Nguyễn Văn A"
                className={`field mt-2 text-sm ${
                  fieldErrors.full_name ? "field-error" : ""
                }`}
              />
              {fieldErrors.full_name && (
                <p className="field-help field-help-error">
                  {fieldErrors.full_name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-username"
                className="block text-sm font-medium text-ink-2"
              >
                Tên đăng nhập * ({username.length}/{INPUT_LIMITS.usernameMax})
              </label>
              <input
                id="reg-username"
                type="text"
                disabled={!configured}
                maxLength={INPUT_LIMITS.usernameMax}
                autoComplete="username"
                aria-invalid={Boolean(fieldErrors.username) || undefined}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setFieldErrors((p) => ({ ...p, username: undefined }));
                }}
                placeholder="nguyenvana_99"
                className={`field mt-2 text-sm ${
                  fieldErrors.username ? "field-error" : ""
                }`}
              />
              <p className="mt-1.5 text-xs text-muted">
                Từ 3 đến {INPUT_LIMITS.usernameMax} ký tự, gồm chữ không dấu, số
                và dấu gạch dưới (_).
              </p>
              {fieldErrors.username && (
                <p className="field-help field-help-error">
                  {fieldErrors.username}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-medium text-ink-2"
              >
                Email *
              </label>
              <input
                id="reg-email"
                type="email"
                disabled={!configured}
                maxLength={INPUT_LIMITS.emailMax}
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email) || undefined}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="ban@example.com"
                className={`field mt-2 text-sm ${
                  fieldErrors.email ? "field-error" : ""
                }`}
              />
              {fieldErrors.email && (
                <p className="field-help field-help-error">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-medium text-ink-2"
              >
                Mật khẩu *
              </label>
              <PasswordInput
                id="reg-password"
                disabled={!configured}
                value={password}
                maxLength={INPUT_LIMITS.passwordMax}
                autoComplete="new-password"
                hasError={Boolean(fieldErrors.password)}
                onChange={(val) => {
                  setPassword(val);
                  setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
              />
              <ul className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
                <li className={pwRules.minLength ? "text-ink" : "text-muted"}>
                  {pwRules.minLength ? "Đạt:" : "Cần:"} 8 đến{" "}
                  {INPUT_LIMITS.passwordMax} ký tự
                </li>
                <li className={pwRules.hasUpper ? "text-ink" : "text-muted"}>
                  {pwRules.hasUpper ? "Đạt:" : "Cần:"} Chữ hoa (A đến Z)
                </li>
                <li className={pwRules.hasLower ? "text-ink" : "text-muted"}>
                  {pwRules.hasLower ? "Đạt:" : "Cần:"} Chữ thường (a đến z)
                </li>
                <li className={pwRules.hasDigit ? "text-ink" : "text-muted"}>
                  {pwRules.hasDigit ? "Đạt:" : "Cần:"} Chữ số (0 đến 9)
                </li>
                <li className={pwRules.hasSpecial ? "text-ink" : "text-muted"}>
                  {pwRules.hasSpecial ? "Đạt:" : "Cần:"} Ký tự đặc biệt
                </li>
              </ul>
              {fieldErrors.password && (
                <p className="field-help field-help-error">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="block text-sm font-medium text-ink-2"
              >
                Nhập lại mật khẩu *
              </label>
              <PasswordInput
                id="reg-confirm-password"
                disabled={!configured}
                value={confirmPassword}
                maxLength={INPUT_LIMITS.passwordMax}
                autoComplete="new-password"
                hasError={Boolean(fieldErrors.confirm_password)}
                onChange={(val) => {
                  setConfirmPassword(val);
                  setFieldErrors((p) => ({ ...p, confirm_password: undefined }));
                }}
              />
              {fieldErrors.confirm_password && (
                <p className="field-help field-help-error">
                  {fieldErrors.confirm_password}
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
              {loading ? "Đang tạo tài khoản…" : "Đăng ký"}
            </button>
          </form>
        )}

        <p className="mt-6 border-t border-rule pt-5 text-sm text-muted">
          Đã có tài khoản?{" "}
          <Link href="/login" className="cellar-link font-medium">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
