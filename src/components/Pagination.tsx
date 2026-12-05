"use client";

import { buildPageNumbers } from "@/lib/domain";

interface PaginationProps {
  page: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  backgroundLoading?: boolean;
  itemLabel?: string;
}

export function Pagination({
  page,
  totalItems,
  pageSize,
  onPageChange,
  backgroundLoading = false,
  itemLabel = "mục",
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);
  const pageNumbers = buildPageNumbers(safePage, totalPages);

  if (totalItems === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 text-xs text-stone-600">
      <div className="flex flex-wrap items-center gap-2 tabular-nums">
        <span>
          Hiển thị <strong className="text-stone-900">{start}–{end}</strong> /{" "}
          <strong className="text-stone-900">{totalItems}</strong> {itemLabel}
        </span>
        {backgroundLoading && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-stone-400">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#722F37]/70"
            />
            Đang tải ngầm các trang sau...
          </span>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Phân trang" className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            className="btn-secondary px-2.5 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Trước
          </button>

          {pageNumbers.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 text-stone-400 select-none"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                aria-current={entry === safePage ? "page" : undefined}
                onClick={() => onPageChange(entry)}
                className={`min-w-8 border px-2.5 py-1.5 text-xs font-medium tabular-nums ${
                  entry === safePage
                    ? "border-[#722F37] bg-[#722F37] text-white"
                    : "btn-secondary"
                }`}
              >
                {entry}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            className="btn-secondary px-2.5 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sau →
          </button>
        </nav>
      )}
    </div>
  );
}
