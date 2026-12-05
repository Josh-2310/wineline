"use client";

import { useMemo, useState } from "react";
import {
  formatVnd,
  MEMBERSHIP_CONFIG,
  type MembershipTier,
} from "@/lib/domain";
import type { Profile } from "@/types";

export interface CustomerRow extends Profile {
  orderCount: number;
  totalSpent: number;
}

export function CustomersManager({
  initialCustomers,
}: {
  initialCustomers: CustomerRow[];
}) {
  const [customers, setCustomers] = useState<CustomerRow[]>(initialCustomers);
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<"all" | MembershipTier>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visible = useMemo(() => {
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
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === userId ? { ...c, membership_tier: nextTier } : c
        )
      );
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "member", "vip", "svip"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTierFilter(key)}
              className={`border px-3 py-1.5 text-xs font-medium ${
                tierFilter === key
                  ? "border-[#722F37] bg-[#722F37] text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              {key === "all" ? "Tất cả" : MEMBERSHIP_CONFIG[key].label}
            </button>
          ))}
        </div>

        <input
          type="search"
          maxLength={60}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm tên, @username hoặc email..."
          className="w-64 border border-stone-300 bg-white px-3 py-1.5 text-xs focus:border-stone-600 focus:outline-none"
        />
      </div>

      {error && (
        <p className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
          {error}
        </p>
      )}

      <div className="overflow-x-auto border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
            <tr>
              <th className="px-4 py-3 font-medium">Khách hàng</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Đơn hoàn tất</th>
              <th className="px-4 py-3 font-medium">Tổng chi tiêu</th>
              <th className="px-4 py-3 font-medium">Hạng thành viên</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-xs text-stone-500"
                >
                  Không có tài khoản nào phù hợp.
                </td>
              </tr>
            ) : (
              visible.map((customer) => (
                <tr key={customer.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-stone-900">
                      {customer.full_name || "Chưa đặt tên"}
                      {customer.role === "admin" && (
                        <span className="ml-2 border border-stone-300 px-1.5 py-0.5 text-[10px] uppercase text-stone-600">
                          Admin
                        </span>
                      )}
                    </p>
                    {customer.username && (
                      <p className="text-xs text-stone-500">
                        @{customer.username}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600">
                    {customer.email ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums text-stone-700">
                    {customer.orderCount}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {formatVnd(customer.totalSpent)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <select
                      aria-label={`Hạng thành viên của ${customer.email ?? customer.id}`}
                      disabled={updatingId === customer.id}
                      value={customer.membership_tier}
                      onChange={(e) =>
                        handleTierChange(
                          customer.id,
                          e.target.value as MembershipTier
                        )
                      }
                      className="border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:border-stone-600 focus:outline-none disabled:opacity-50"
                    >
                      <option value="member">Thành viên Thường</option>
                      <option value="vip">VIP (Freeship + Giảm 5%)</option>
                      <option value="svip">SVIP (Freeship + Giảm 15%)</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
