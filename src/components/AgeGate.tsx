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
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-xs"
    >
      <div className="animate-pop w-full max-w-md border border-stone-200 bg-white p-8 text-stone-900 shadow-xl">
        <p className="text-xs uppercase tracking-widest text-stone-500">
          WineLine · Xác nhận độ tuổi
        </p>
        <h2 id="age-gate-title" className="mt-2 text-xl font-semibold">
          Bạn đã đủ 18 tuổi chưa?
        </h2>

        {status === "denied" ? (
          <div className="mt-4 space-y-4 text-sm text-stone-600">
            <p>
              Sản phẩm trên WineLine là đồ uống có cồn và chỉ dành cho người từ
              đủ 18 tuổi trở lên theo quy định pháp luật Việt Nam.
            </p>
            <p className="text-stone-500">
              Vui lòng quay lại khi bạn đã đủ độ tuổi quy định.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Website này trưng bày và bán các sản phẩm đồ uống có cồn. Vui lòng
              xác nhận bạn đã đủ 18 tuổi để tiếp tục duyệt danh mục sản phẩm.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleConfirm}
                className="btn-primary flex-1 px-4 py-2.5 text-sm font-medium"
              >
                Tôi đã đủ 18 tuổi
              </button>
              <button
                type="button"
                onClick={() => setStatus("denied")}
                className="btn-secondary flex-1 px-4 py-2.5 text-sm font-medium"
              >
                Chưa đủ 18 tuổi
              </button>
            </div>
            <p className="mt-4 text-xs text-stone-500">
              Thưởng thức có trách nhiệm. Đã uống rượu bia không lái xe.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
