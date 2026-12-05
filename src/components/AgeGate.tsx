"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const AGE_STORAGE_KEY = "wineline_age_verified_18";

export function AgeGate() {
  const pathname = usePathname();
  const [status, setStatus] = useState<"checking" | "verified" | "prompt" | "denied">("checking");

  useEffect(() => {
    if (pathname.startsWith("/admin")) {
      setStatus("verified");
      return;
    }
    try {
      const ok = localStorage.getItem(AGE_STORAGE_KEY) === "true";
      setStatus(ok ? "verified" : "prompt");
    } catch {
      setStatus("prompt");
    }
  }, [pathname]);

  if (status === "checking" || status === "verified") return null;

  function handleConfirm() {
    try {
      localStorage.setItem(AGE_STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors
    }
    setStatus("verified");
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-backdrop p-4"
    >
      <div className="well-lifted grained w-full max-w-md p-8 text-ink shadow-card sm:p-10">
        <h2 id="age-gate-title" className="text-3xl text-ink">
          Bạn đã đủ 18 tuổi chưa?
        </h2>

        {status === "denied" ? (
          <div className="mt-4 space-y-4 text-base text-ink-2">
            <p>
              Sản phẩm tại Wineline là đồ uống có cồn, chỉ phục vụ người từ đủ
              18 tuổi trở lên theo quy định pháp luật Việt Nam.
            </p>
            <p className="text-sm text-muted">
              Hẹn gặp lại khi bạn đã đủ độ tuổi quy định.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-4 text-base leading-relaxed text-ink-2">
              Hầm rượu trưng bày và bán đồ uống có cồn. Vui lòng xác nhận độ
              tuổi trước khi xem kệ rượu.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleConfirm}
                className="btn-primary flex-1"
              >
                Tôi đã đủ 18 tuổi
              </button>
              <button
                type="button"
                onClick={() => setStatus("denied")}
                className="btn-secondary flex-1"
              >
                Chưa đủ 18 tuổi
              </button>
            </div>
            <p className="mt-6 text-xs text-muted">
              Thưởng thức có trách nhiệm. Đã uống rượu bia không lái xe.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
