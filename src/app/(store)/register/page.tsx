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
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="border border-stone-200 bg-white p-7">
        <p className="text-xs uppercase tracking-widest text-stone-500">
          Tài khoản WineLite
        </p>
        <h1 className="mt-2 text-xl font-semibold text-stone-900">
          Đăng ký tài khoản
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Dành cho khách hàng từ đủ 18 tuổi trở lên.
        </p>

        {!configured && (
          <p className="mt-4 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Chưa cấu hình biến môi trường Supabase trong <code>.env.local</code>.
          </p>
        )}

        {notice ? (
          <div className="mt-5 space-y-4">
            <p className="border border-stone-200 bg-stone-50 p-3.5 text-sm text-stone-800">
              {notice}
            </p>
            <Link
              href="/login"
              className="btn-primary block w-full py-2.5 text-center text-sm font-medium"
            >
              Chuyển tới trang đăng nhập
            </Link>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-xs font-medium text-stone-700"
              >
                Họ và tên * ({fullName.length}/{INPUT_LIMITS.fullNameMax})
              </label>
              <input
                id="reg-fullname"
                type="text"
                disabled={!configured}
                maxLength={INPUT_LIMITS.fullNameMax}
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setFieldErrors((p) => ({ ...p, full_name: undefined }));
                }}
                placeholder="Nguyễn Văn A"
                className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none disabled:bg-stone-100 ${
                  fieldErrors.full_name
                    ? "border-red-500"
                    : "border-stone-300 focus:border-stone-600"
                }`}
              />
              {fieldErrors.full_name && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.full_name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-username"
                className="block text-xs font-medium text-stone-700"
              >
                Tên đăng nhập * ({username.length}/{INPUT_LIMITS.usernameMax})
              </label>
              <input
                id="reg-username"
                type="text"
                disabled={!configured}
                maxLength={INPUT_LIMITS.usernameMax}
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setFieldErrors((p) => ({ ...p, username: undefined }));
                }}
                placeholder="nguyenvana_99"
                className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none disabled:bg-stone-100 ${
                  fieldErrors.username
                    ? "border-red-500"
                    : "border-stone-300 focus:border-stone-600"
                }`}
              />
              <p className="mt-1 text-[11px] text-stone-500">
                3–{INPUT_LIMITS.usernameMax} ký tự, gồm chữ không dấu, số và dấu gạch dưới (_).
              </p>
              {fieldErrors.username && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.username}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium text-stone-700"
              >
                Email *
              </label>
              <input
                id="reg-email"
                type="email"
                disabled={!configured}
                maxLength={INPUT_LIMITS.emailMax}
                autoComplete="email"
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
              <label
                htmlFor="reg-password"
                className="block text-xs font-medium text-stone-700"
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
              <ul className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
                <li className={pwRules.minLength ? "text-emerald-700" : "text-stone-500"}>
                  {pwRules.minLength ? "✓" : "○"} 8–{INPUT_LIMITS.passwordMax} ký tự
                </li>
                <li className={pwRules.hasUpper ? "text-emerald-700" : "text-stone-500"}>
                  {pwRules.hasUpper ? "✓" : "○"} Có chữ hoa (A–Z)
                </li>
                <li className={pwRules.hasLower ? "text-emerald-700" : "text-stone-500"}>
                  {pwRules.hasLower ? "✓" : "○"} Có chữ thường (a–z)
                </li>
                <li className={pwRules.hasDigit ? "text-emerald-700" : "text-stone-500"}>
                  {pwRules.hasDigit ? "✓" : "○"} Có chữ số (0–9)
                </li>
                <li className={pwRules.hasSpecial ? "text-emerald-700" : "text-stone-500"}>
                  {pwRules.hasSpecial ? "✓" : "○"} Có ký tự đặc biệt
                </li>
              </ul>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="block text-xs font-medium text-stone-700"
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
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.confirm_password}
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
              {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
            </button>
          </form>
        )}

        <p className="mt-5 border-t border-stone-200 pt-4 text-xs text-stone-600">
          Đã có tài khoản?{" "}
          <Link
            href="/login"
            className="font-medium text-[#722F37] hover:underline"
          >
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
