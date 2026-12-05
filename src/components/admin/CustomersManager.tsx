"use client";

import { useEffect, useMemo, useState } from "react";
import { Pagination } from "@/components/Pagination";
import { useProgressiveList } from "@/components/useProgressiveList";
import {
  formatVnd,
  MEMBERSHIP_CONFIG,
  type MembershipTier,
} from "@/lib/domain";
import type { Profile } from "@/types";

const PAGE_SIZE = 10;

export interface CustomerRow extends Profile {
  orderCount: number;
  totalSpent: number;
}

export function CustomersManager({
  initialCustomers,
  initialTotal,
}: {
  initialCustomers: CustomerRow[];
  initialTotal: number;
}) {
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<"all" | MembershipTier>("all");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasFilter = tierFilter !== "all" || Boolean(search.trim());

  const {
    loadedItems: customers,
    allLoaded,
    backgroundLoading,
    totalCount,
    ensureRangeLoaded,
    isRangeReady,
    getUnfilteredSlice,
    updateItem,
  } = useProgressiveList<CustomerRow>({
    initialItems: initialCustomers,
    totalCount: initialTotal,
    batchSize: PAGE_SIZE,
    fetchUrl: "/api/admin/customers",
    urgent: hasFilter,
  });

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (tierFilter !== "all" && c.membership_tier !== tierFilter) return false;
      if (
        q &&
        !c.full_name.toLowerCase().includes(q) &&
        !(c.email ?? "").toLowerCase().includes(q) &&
        !(c.username ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [customers, search, tierFilter]);

  const effectiveTotal = hasFilter ? filteredCustomers.length : totalCount;
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const endIdx = startIdx + PAGE_SIZE;

  useEffect(() => {
    if (!hasFilter) {
      ensureRangeLoaded(startIdx, endIdx);
    }
  }, [hasFilter, startIdx, endIdx, ensureRangeLoaded]);

  const pageReady = hasFilter
    ? allLoaded || filteredCustomers.length > 0
    : isRangeReady(startIdx, endIdx);

  const pageCustomers = hasFilter
    ? filteredCustomers.slice(startIdx, endIdx)
    : getUnfilteredSlice(startIdx, endIdx);

  async function handleTierChange(userId: string, nextTier: MembershipTier) {
    setError(null);
    setUpdatingId(userId);
    try {
      const res = await fetch(`/api/admin/customers/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ membership_tier: nextTier }),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "Không thể cập nhật hạng thành viên.");
        return;
      }
      updateItem(userId, (c) => ({ ...c, membership_tier: nextTier }));
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(["all", "member", "vip", "svip"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={tierFilter === key}
              onClick={() => {
                setTierFilter(key);
                setPage(1);
              }}
              className={`chip ${tierFilter === key ? "chip-active" : ""}`}
            >
              {key === "all" ? "Tất cả" : MEMBERSHIP_CONFIG[key].label}
            </button>
          ))}
        </div>

        <input
          type="search"
          aria-label="Tìm khách hàng"
          maxLength={60}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Tìm tên, @username hoặc email…"
          className="field w-full text-sm sm:w-72"
        />
      </div>

      {error && (
        <p className="rounded-card bg-error-surface px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-rule text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                Khách hàng
              </th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Email</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                Đơn hoàn tất
              </th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                Tổng chi tiêu
              </th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                Hạng thành viên
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule border-b border-rule">
            {!pageReady ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={5} className="px-4 py-3">
                    <div className="skeleton h-10 w-full" />
                  </td>
                </tr>
              ))
            ) : pageCustomers.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-muted"
                >
                  Không có tài khoản nào phù hợp.
                </td>
              </tr>
            ) : (
              pageCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="transition-colors duration-150 hover:bg-paper-2"
                >
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ink">
                        {customer.full_name || "Chưa đặt tên"}
                      </span>
                      {customer.role === "admin" && (
                        <span className="rounded-pill bg-paper-3 px-2.5 py-0.5 text-xs text-ink-2">
                          Quản trị
                        </span>
                      )}
                    </div>
                    {customer.username && (
                      <p className="mt-0.5 text-xs text-muted">
                        @{customer.username}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-4 text-xs text-ink-2">
                    {customer.email ?? "Chưa có"}
                  </td>
                  <td className="px-4 py-4 text-sm tabular-nums text-ink-2">
                    {customer.orderCount}
                  </td>
                  <td className="price-figure px-4 py-4 text-base">
                    {formatVnd(customer.totalSpent)}
                  </td>
                  <td className="px-4 py-4 text-xs">
                    <select
                      aria-label={`Hạng thành viên của ${
                        customer.email ?? customer.id
                      }`}
                      disabled={updatingId === customer.id}
                      value={customer.membership_tier}
                      onChange={(e) =>
                        handleTierChange(
                          customer.id,
                          e.target.value as MembershipTier
                        )
                      }
                      className="field min-w-52 text-xs"
                    >
                      <option value="member">Thành viên Thường</option>
                      <option value="vip">VIP (Miễn phí ship, giảm 5%)</option>
                      <option value="svip">
                        SVIP (Miễn phí ship, giảm 15%)
                      </option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={safePage}
        totalItems={effectiveTotal}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        backgroundLoading={backgroundLoading}
        itemLabel="khách hàng"
      />
    </div>
  );
}
