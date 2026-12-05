"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/PasswordInput";
import {
  INPUT_LIMITS,
  inspectPassword,
  validateStrongPassword,
} from "@/lib/domain";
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

  const pwRules = inspectPassword(newPassword);

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    setSuccess(null);

    const nextErrors: { newPassword?: string; confirmPassword?: string } = {};
    const pwErr = validateStrongPassword(newPassword);
    if (pwErr) nextErrors.newPassword = pwErr;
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
          <label
            htmlFor="acc-new-pw"
            className="block text-xs font-medium text-stone-700"
          >
            Mật khẩu mới *
          </label>
          <PasswordInput
            id="acc-new-pw"
            value={newPassword}
            maxLength={INPUT_LIMITS.passwordMax}
            autoComplete="new-password"
            placeholder="Tối thiểu 8 ký tự"
            hasError={Boolean(fieldErrors.newPassword)}
            onChange={(val) => {
              setNewPassword(val);
              setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
            }}
          />
          <ul className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
            <li className={pwRules.minLength ? "text-emerald-700" : "text-stone-500"}>
              {pwRules.minLength ? "✓" : "○"} 8–{INPUT_LIMITS.passwordMax} ký tự
            </li>
            <li className={pwRules.hasUpper ? "text-emerald-700" : "text-stone-500"}>
              {pwRules.hasUpper ? "✓" : "○"} Có chữ hoa
            </li>
            <li className={pwRules.hasLower ? "text-emerald-700" : "text-stone-500"}>
              {pwRules.hasLower ? "✓" : "○"} Có chữ thường
            </li>
            <li className={pwRules.hasDigit ? "text-emerald-700" : "text-stone-500"}>
              {pwRules.hasDigit ? "✓" : "○"} Có chữ số
            </li>
            <li className={pwRules.hasSpecial ? "text-emerald-700" : "text-stone-500"}>
              {pwRules.hasSpecial ? "✓" : "○"} Có ký tự đặc biệt
            </li>
          </ul>
          {fieldErrors.newPassword && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.newPassword}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="acc-confirm-pw"
            className="block text-xs font-medium text-stone-700"
          >
            Nhập lại mật khẩu mới *
          </label>
          <PasswordInput
            id="acc-confirm-pw"
            value={confirmPassword}
            maxLength={INPUT_LIMITS.passwordMax}
            autoComplete="new-password"
            hasError={Boolean(fieldErrors.confirmPassword)}
            onChange={(val) => {
              setConfirmPassword(val);
              setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }}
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
