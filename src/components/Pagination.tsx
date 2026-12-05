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
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6 text-sm text-muted">
      <div className="flex flex-wrap items-center gap-3 tabular-nums">
        <span>
          Hiển thị <strong className="font-medium text-ink">{start}</strong> đến{" "}
          <strong className="font-medium text-ink">{end}</strong> trong{" "}
          <strong className="font-medium text-ink">{totalItems}</strong>{" "}
          {itemLabel}
        </span>
        {backgroundLoading && (
          <span role="status" className="text-xs text-muted">
            Đang tải ngầm các trang sau…
          </span>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Phân trang" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            className="chip"
          >
            Trước
          </button>

          {pageNumbers.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-muted select-none"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                aria-current={entry === safePage ? "page" : undefined}
                onClick={() => onPageChange(entry)}
                className={`chip min-w-11 tabular-nums ${
                  entry === safePage ? "chip-active" : ""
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
            className="chip"
          >
            Sau
          </button>
        </nav>
      )}
    </div>
  );
}
