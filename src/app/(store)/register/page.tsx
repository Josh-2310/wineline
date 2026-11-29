"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createBrowserSupabase,
  isPublicSupabaseConfigured,
} from "@/lib/supabase/client";
import { validateEmail } from "@/lib/domain";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isPublicSupabaseConfigured();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const nextErrors: {
      fullName?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Họ tên phải có ít nhất 2 ký tự.";
    }
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (password.length < 6) {
      nextErrors.password = "Mật khẩu phải có ít nhất 6 ký tự.";
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const supabase = createBrowserSupabase();
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
        },
      });

      if (authError) {
        setError(authError.message || "Không thể đăng ký tài khoản.");
        return;
      }

      if (data.session) {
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
          Tạo tài khoản mới dành cho khách hàng từ đủ 18 tuổi trở lên.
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
              <label className="block text-xs font-medium text-stone-700">
                Họ và tên *
              </label>
              <input
                type="text"
                disabled={!configured}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setFieldErrors((p) => ({ ...p, fullName: undefined }));
                }}
                placeholder="Nguyễn Văn A"
                className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none disabled:bg-stone-100 ${
                  fieldErrors.fullName
                    ? "border-red-500"
                    : "border-stone-300 focus:border-stone-600"
                }`}
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName}</p>
              )}
            </div>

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
                Mật khẩu (tối thiểu 6 ký tự) *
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

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Nhập lại mật khẩu *
              </label>
              <input
                type="password"
                disabled={!configured}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none disabled:bg-stone-100 ${
                  fieldErrors.confirmPassword
                    ? "border-red-500"
                    : "border-stone-300 focus:border-stone-600"
                }`}
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.confirmPassword}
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
          <Link href="/login" className="font-medium text-[#722F37] hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
