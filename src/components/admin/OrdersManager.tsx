"use client";

import { useEffect, useMemo, useState } from "react";
import { Pagination } from "@/components/Pagination";
import { useProgressiveList } from "@/components/useProgressiveList";
import {
  ALLOWED_STATUS_TRANSITIONS,
  formatVnd,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/domain";
import type { Order, OrderStatus, PaymentMethod } from "@/types";

const PAGE_SIZE = 10;

const FILTER_OPTIONS: Array<{ value: "all" | OrderStatus; label: string }> = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chờ duyệt" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "processing", label: "Đang xử lý" },
  { value: "completed", label: "Hoàn tất" },
  { value: "cancelled", label: "Đã hủy" },
];

export function OrdersManager({
  initialOrders,
  initialTotal,
  initialStatusCounts,
}: {
  initialOrders: Order[];
  initialTotal: number;
  initialStatusCounts: Record<OrderStatus, number>;
}) {
  const [statusCounts, setStatusCounts] =
    useState<Record<OrderStatus, number>>(initialStatusCounts);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [paymentFilter, setPaymentFilter] = useState<"all" | PaymentMethod>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialOrders[0]?.id ?? null
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasFilter =
    filter !== "all" || paymentFilter !== "all" || Boolean(search.trim());

  const {
    loadedItems: orders,
    allLoaded,
    backgroundLoading,
    totalCount,
    ensureRangeLoaded,
    isRangeReady,
    getUnfilteredSlice,
    updateItem,
  } = useProgressiveList<Order>({
    initialItems: initialOrders,
    totalCount: initialTotal,
    batchSize: PAGE_SIZE,
    fetchUrl: "/api/admin/orders",
    urgent: hasFilter,
  });

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && o.status !== filter) return false;
      if (paymentFilter !== "all" && o.payment_method !== paymentFilter) {
        return false;
      }
      if (
        q &&
        !o.order_code.toLowerCase().includes(q) &&
        !o.customer_name.toLowerCase().includes(q) &&
        !o.customer_phone.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, filter, paymentFilter, search]);

  const effectiveTotal = hasFilter ? filteredOrders.length : totalCount;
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
    ? allLoaded || filteredOrders.length > 0
    : isRangeReady(startIdx, endIdx);

  const pageOrders = hasFilter
    ? filteredOrders.slice(startIdx, endIdx)
    : getUnfilteredSlice(startIdx, endIdx);

  const selectedOrder =
    orders.find((o) => o.id === selectedId) ?? pageOrders[0] ?? null;

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setError(null);
    setUpdatingId(orderId);
    const prevStatus = orders.find((o) => o.id === orderId)?.status;
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "Không thể cập nhật trạng thái đơn.");
        return;
      }
      updateItem(orderId, (o) => ({ ...o, status: nextStatus }));
      if (prevStatus && prevStatus !== nextStatus) {
        setStatusCounts((prev) => ({
          ...prev,
          [prevStatus]: Math.max(0, prev[prevStatus] - 1),
          [nextStatus]: prev[nextStatus] + 1,
        }));
      }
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
          {FILTER_OPTIONS.map((opt) => {
            const count =
              opt.value === "all"
                ? totalCount
                : allLoaded
                  ? orders.filter((o) => o.status === opt.value).length
                  : statusCounts[opt.value];
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setFilter(opt.value);
                  setPage(1);
                }}
                className={`border px-3 py-1.5 text-xs font-medium ${
                  filter === opt.value
                    ? "border-[#722F37] bg-[#722F37] text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
                }`}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            maxLength={60}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm mã đơn, tên hoặc SĐT..."
            className="w-56 border border-stone-300 bg-white px-3 py-1.5 text-xs focus:border-stone-600 focus:outline-none"
          />
          <select
            aria-label="Lọc theo phương thức thanh toán"
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value as "all" | PaymentMethod);
              setPage(1);
            }}
            className="border border-stone-300 bg-white px-3 py-1.5 text-xs focus:border-stone-600 focus:outline-none"
          >
            <option value="all">Mọi thanh toán</option>
            <option value="cod">COD</option>
            <option value="bank_transfer">Chuyển khoản</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
          {error}
        </p>
      )}

      {pageReady && effectiveTotal === 0 ? (
        <div className="border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          Không tìm thấy đơn hàng nào phù hợp.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-3">
            <div className="overflow-x-auto border border-stone-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Mã đơn</th>
                    <th className="px-4 py-3 font-medium">Khách hàng</th>
                    <th className="px-4 py-3 font-medium">Tổng tiền</th>
                    <th className="px-4 py-3 font-medium">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {!pageReady
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i}>
                          <td colSpan={4} className="px-4 py-3">
                            <div className="skeleton h-10 w-full" />
                          </td>
                        </tr>
                      ))
                    : pageOrders.map((order) => {
                        const isSelected = selectedOrder?.id === order.id;
                        return (
                          <tr
                            key={order.id}
                            onClick={() => setSelectedId(order.id)}
                            className={`cursor-pointer ${
                              isSelected ? "bg-stone-100" : "hover:bg-stone-50"
                            }`}
                          >
                            <td className="px-4 py-3 font-medium text-stone-900 tabular-nums">
                              {order.order_code}
                              <div className="text-xs font-normal text-stone-500">
                                {new Date(order.created_at).toLocaleString("vi-VN")}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-stone-700">
                              <div>{order.customer_name}</div>
                              <div className="text-xs text-stone-500 tabular-nums">
                                {order.customer_phone}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-medium tabular-nums">
                              {formatVnd(order.total)}
                            </td>
                            <td className="px-4 py-3 text-xs text-stone-700">
                              <div>{ORDER_STATUS_LABELS[order.status]}</div>
                              {order.transfer_bill_url && (
                                <div className="mt-0.5 text-[11px] font-medium text-[#722F37]">
                                  Có ảnh bill
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                </tbody>
              </table>
            </div>

            <Pagination
              page={safePage}
              totalItems={effectiveTotal}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
              backgroundLoading={backgroundLoading}
              itemLabel="đơn hàng"
            />
          </div>

          {selectedOrder && (
            <div className="h-fit border border-stone-200 bg-white p-5 lg:col-span-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-stone-500">Chi tiết đơn hàng</p>
                  <h2 className="mt-0.5 text-lg font-semibold text-stone-900 tabular-nums">
                    {selectedOrder.order_code}
                  </h2>
                </div>
                <span className="border border-stone-300 px-2.5 py-1 text-xs text-stone-700">
                  {ORDER_STATUS_LABELS[selectedOrder.status]}
                </span>
              </div>

              <dl className="mt-4 space-y-1.5 border-y border-stone-200 py-3.5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-500">Người nhận</dt>
                  <dd className="text-right font-medium text-stone-900">
                    {selectedOrder.customer_name}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-500">Số điện thoại</dt>
                  <dd className="text-right tabular-nums text-stone-900">
                    {selectedOrder.customer_phone}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-500">Địa chỉ</dt>
                  <dd className="text-right text-stone-800">
                    {selectedOrder.shipping_address}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone-500">Thanh toán</dt>
                  <dd className="text-right text-stone-800">
                    {PAYMENT_METHOD_LABELS[selectedOrder.payment_method]}
                  </dd>
                </div>
                {selectedOrder.note && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-500">Ghi chú</dt>
                    <dd className="text-right text-stone-800">
                      {selectedOrder.note}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-4">
                <p className="text-xs font-medium text-stone-500">Sản phẩm</p>
                <ul className="mt-2 divide-y divide-stone-100 text-xs">
                  {(selectedOrder.items ?? []).map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between gap-2 py-2"
                    >
                      <span className="text-stone-800">
                        {item.product_name} × {item.quantity}
                      </span>
                      <span className="shrink-0 tabular-nums text-stone-900">
                        {formatVnd(item.line_total)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 space-y-1 border-t border-stone-200 pt-3 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Tạm tính</span>
                    <span className="tabular-nums">
                      {formatVnd(selectedOrder.subtotal)}
                    </span>
                  </div>
                  {(selectedOrder.discount_amount ?? 0) > 0 && (
                    <div className="flex justify-between text-[#722F37]">
                      <span>Ưu đãi thành viên</span>
                      <span className="tabular-nums">
                        −{formatVnd(selectedOrder.discount_amount ?? 0)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-600">
                    <span>Phí ship</span>
                    <span className="tabular-nums">
                      {selectedOrder.shipping_fee === 0
                        ? "Miễn phí"
                        : formatVnd(selectedOrder.shipping_fee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 text-sm font-semibold text-stone-900">
                    <span>Tổng cộng</span>
                    <span className="tabular-nums">
                      {formatVnd(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {selectedOrder.payment_method === "bank_transfer" && (
                <div className="mt-4 border-t border-stone-200 pt-4">
                  <p className="text-xs font-medium text-stone-500">
                    Ảnh bill chuyển khoản
                  </p>
                  {selectedOrder.transfer_bill_signed_url ? (
                    <div className="mt-2 space-y-2">
                      <a
                        href={selectedOrder.transfer_bill_signed_url}
                        target="_blank"
                        rel="noreferrer"
                        className="block border border-stone-200 bg-white p-2 hover:border-stone-400"
                      >
                        <img
                          src={selectedOrder.transfer_bill_signed_url}
                          alt={`Bill chuyển khoản đơn ${selectedOrder.order_code}`}
                          className="max-h-60 w-full object-contain"
                        />
                      </a>
                      <a
                        href={selectedOrder.transfer_bill_signed_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary inline-block px-3 py-1.5 text-xs font-medium"
                      >
                        Mở ảnh bill kích thước đầy đủ ↗
                      </a>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs text-stone-500">
                      Khách hàng chưa tải lên ảnh bill cho đơn chuyển khoản này.
                    </p>
                  )}
                </div>
              )}

              {ALLOWED_STATUS_TRANSITIONS[selectedOrder.status].length > 0 && (
                <div className="mt-5 border-t border-stone-200 pt-4">
                  <p className="text-xs font-medium text-stone-500">
                    Chuyển trạng thái
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {ALLOWED_STATUS_TRANSITIONS[selectedOrder.status].map(
                      (next) => (
                        <button
                          key={next}
                          type="button"
                          disabled={updatingId === selectedOrder.id}
                          onClick={() =>
                            handleStatusChange(selectedOrder.id, next)
                          }
                          className={`px-3 py-1.5 text-xs font-medium ${next === "cancelled"
                              ? "btn-secondary"
                              : "btn-primary"
                            } disabled:opacity-50`}
                        >
                          {ORDER_STATUS_LABELS[next]}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
