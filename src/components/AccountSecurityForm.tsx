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
        className="well grained space-y-5 p-6"
      >
        <h2 className="text-2xl text-ink">Đổi mật khẩu</h2>

        <div>
          <label
            htmlFor="acc-new-pw"
            className="block text-sm font-medium text-ink-2"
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
          <ul className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
            <li className={pwRules.minLength ? "text-ink" : "text-muted"}>
              {pwRules.minLength ? "Đạt:" : "Cần:"} 8 đến{" "}
              {INPUT_LIMITS.passwordMax} ký tự
            </li>
            <li className={pwRules.hasUpper ? "text-ink" : "text-muted"}>
              {pwRules.hasUpper ? "Đạt:" : "Cần:"} Có chữ hoa
            </li>
            <li className={pwRules.hasLower ? "text-ink" : "text-muted"}>
              {pwRules.hasLower ? "Đạt:" : "Cần:"} Có chữ thường
            </li>
            <li className={pwRules.hasDigit ? "text-ink" : "text-muted"}>
              {pwRules.hasDigit ? "Đạt:" : "Cần:"} Có chữ số
            </li>
            <li className={pwRules.hasSpecial ? "text-ink" : "text-muted"}>
              {pwRules.hasSpecial ? "Đạt:" : "Cần:"} Ký tự đặc biệt
            </li>
          </ul>
          {fieldErrors.newPassword && (
            <p className="field-help field-help-error">
              {fieldErrors.newPassword}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="acc-confirm-pw"
            className="block text-sm font-medium text-ink-2"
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
            <p className="field-help field-help-error">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        {serverError && (
          <p className="rounded-card bg-error-surface px-4 py-3 text-sm text-error">
            {serverError}
          </p>
        )}
        {success && (
          <p className="rounded-card bg-paper-3 px-4 py-3 text-sm text-ink">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          aria-busy={saving}
          className="btn-primary btn-compact w-full"
        >
          {saving ? "Đang cập nhật…" : "Cập nhật mật khẩu"}
        </button>
      </form>

      <div className="well p-6">
        <button
          type="button"
          onClick={handleLogout}
          className="btn-secondary btn-compact w-full"
        >
          Đăng xuất tài khoản
        </button>
      </div>
    </div>
  );
}
