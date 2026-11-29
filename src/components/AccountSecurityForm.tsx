"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";

export function AccountSecurityForm() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    setSuccess(null);

    const nextErrors: { newPassword?: string; confirmPassword?: string } = {};
    if (newPassword.length < 6) {
      nextErrors.newPassword = "Mật khẩu mới phải có ít nhất 6 ký tự.";
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const supabase = createBrowserSupabase();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        setServerError(error.message || "Không thể đổi mật khẩu.");
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Đã cập nhật mật khẩu mới thành công.");
    } catch {
      setServerError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form
        noValidate
        onSubmit={handleChangePassword}
        className="space-y-4 border border-stone-200 bg-white p-5"
      >
        <h2 className="text-base font-semibold text-stone-900">Đổi mật khẩu</h2>

        <div>
          <label className="block text-xs font-medium text-stone-700">
            Mật khẩu mới *
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
            }}
            placeholder="Tối thiểu 6 ký tự"
            className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none ${
              fieldErrors.newPassword
                ? "border-red-500"
                : "border-stone-300 focus:border-stone-600"
            }`}
          />
          {fieldErrors.newPassword && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.newPassword}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-700">
            Nhập lại mật khẩu mới *
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }}
            className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none ${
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

        {serverError && (
          <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {serverError}
          </p>
        )}
        {success && (
          <p className="border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-800">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="btn-primary w-full py-2.5 text-sm font-medium disabled:opacity-60"
        >
          {saving ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </button>
      </form>

      <div className="border border-stone-200 bg-white p-5">
        <button
          type="button"
          onClick={handleLogout}
          className="btn-secondary w-full py-2.5 text-sm font-medium"
        >
          Đăng xuất tài khoản
        </button>
      </div>
    </div>
  );
}
