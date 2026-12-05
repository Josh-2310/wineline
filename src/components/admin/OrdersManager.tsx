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
  const [paymentFilter, setPaymentFilter] = useState<"all" | PaymentMethod>(
    "all"
  );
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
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
                aria-pressed={filter === opt.value}
                onClick={() => {
                  setFilter(opt.value);
                  setPage(1);
                }}
                className={`chip tabular-nums ${
                  filter === opt.value ? "chip-active" : ""
                }`}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            aria-label="Tìm đơn hàng"
            maxLength={60}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm mã đơn, tên hoặc SĐT…"
            className="field w-60 text-sm"
          />
          <select
            aria-label="Lọc theo phương thức thanh toán"
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value as "all" | PaymentMethod);
              setPage(1);
            }}
            className="field w-44 text-sm"
          >
            <option value="all">Mọi thanh toán</option>
            <option value="cod">COD</option>
            <option value="bank_transfer">Chuyển khoản</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="rounded-card bg-error-surface px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}

      {pageReady && effectiveTotal === 0 ? (
        <div className="well p-10 text-center text-sm text-muted">
          Không tìm thấy đơn hàng nào phù hợp.
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-rule text-xs text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium whitespace-nowrap">
                      Mã đơn
                    </th>
                    <th className="px-4 py-3 font-medium whitespace-nowrap">
                      Khách hàng
                    </th>
                    <th className="px-4 py-3 font-medium whitespace-nowrap">
                      Tổng tiền
                    </th>
                    <th className="px-4 py-3 font-medium whitespace-nowrap">
                      Trạng thái
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule border-b border-rule">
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
                            className={`cursor-pointer transition-colors duration-150 ${
                              isSelected
                                ? "bg-paper-3"
                                : "hover:bg-paper-2"
                            }`}
                          >
                            <td className="px-4 py-4 font-medium text-ink tabular-nums">
                              {order.order_code}
                              <div className="mt-0.5 text-xs font-normal text-muted">
                                {new Date(order.created_at).toLocaleString(
                                  "vi-VN"
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-4 text-ink-2">
                              <div>{order.customer_name}</div>
                              <div className="mt-0.5 text-xs text-muted tabular-nums">
                                {order.customer_phone}
                              </div>
                            </td>
                            <td className="price-figure px-4 py-4 text-base">
                              {formatVnd(order.total)}
                            </td>
                            <td className="px-4 py-4 text-xs text-ink-2">
                              <div>{ORDER_STATUS_LABELS[order.status]}</div>
                              {order.transfer_bill_url && (
                                <div className="mt-1">
                                  <span className="rounded-pill bg-accent px-2 py-0.5 text-xs font-semibold text-accent-ink">
                                    Có biên lai
                                  </span>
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
            <div className="well grained h-fit p-6 lg:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl text-ink tabular-nums">
                    {selectedOrder.order_code}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted tabular-nums">
                    {new Date(selectedOrder.created_at).toLocaleString("vi-VN")}
                  </p>
                </div>
                <span className="rounded-pill bg-paper-3 px-3 py-1 text-xs font-medium text-ink">
                  {ORDER_STATUS_LABELS[selectedOrder.status]}
                </span>
              </div>

              <dl className="mt-5 space-y-2 border-y border-rule py-4 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Người nhận</dt>
                  <dd className="text-right font-medium text-ink">
                    {selectedOrder.customer_name}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Số điện thoại</dt>
                  <dd className="text-right tabular-nums text-ink">
                    {selectedOrder.customer_phone}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Địa chỉ</dt>
                  <dd className="text-right text-ink-2">
                    {selectedOrder.shipping_address}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Thanh toán</dt>
                  <dd className="text-right text-ink-2">
                    {PAYMENT_METHOD_LABELS[selectedOrder.payment_method]}
                  </dd>
                </div>
                {selectedOrder.note && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Ghi chú</dt>
                    <dd className="text-right text-ink-2">
                      {selectedOrder.note}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-5">
                <h3 className="text-lg text-ink">Chai rượu trong đơn</h3>
                <ul className="mt-3 divide-y divide-rule text-xs">
                  {(selectedOrder.items ?? []).map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between gap-3 py-2.5"
                    >
                      <span className="text-ink-2">
                        {item.product_name} × {item.quantity}
                      </span>
                      <span className="shrink-0 tabular-nums text-ink">
                        {formatVnd(item.line_total)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 space-y-1.5 border-t border-rule pt-3 text-xs">
                  <div className="flex justify-between text-ink-2">
                    <span>Tạm tính</span>
                    <span className="tabular-nums text-ink">
                      {formatVnd(selectedOrder.subtotal)}
                    </span>
                  </div>
                  {(selectedOrder.discount_amount ?? 0) > 0 && (
                    <div className="flex justify-between text-ink-2">
                      <span>Ưu đãi thành viên</span>
                      <span className="price-figure text-sm">
                        −{formatVnd(selectedOrder.discount_amount ?? 0)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-ink-2">
                    <span>Phí giao hàng</span>
                    <span className="tabular-nums text-ink">
                      {selectedOrder.shipping_fee === 0
                        ? "Miễn phí"
                        : formatVnd(selectedOrder.shipping_fee)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-sm font-medium text-ink">
                      Tổng cộng
                    </span>
                    <span className="price-figure text-xl">
                      {formatVnd(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {selectedOrder.payment_method === "bank_transfer" && (
                <div className="mt-5 border-t border-rule pt-5">
                  <p className="text-xs font-medium text-muted">
                    Ảnh biên lai chuyển khoản
                  </p>
                  {selectedOrder.transfer_bill_signed_url ? (
                    <div className="mt-3 space-y-3">
                      <a
                        href={selectedOrder.transfer_bill_signed_url}
                        target="_blank"
                        rel="noreferrer"
                        className="photo-ring block overflow-hidden rounded-card bg-paper-3 p-2"
                      >
                        <img
                          src={selectedOrder.transfer_bill_signed_url}
                          alt={`Biên lai chuyển khoản đơn ${selectedOrder.order_code}`}
                          className="max-h-60 w-full object-contain"
                        />
                      </a>
                      <a
                        href={selectedOrder.transfer_bill_signed_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary btn-compact inline-flex"
                      >
                        Mở ảnh biên lai
                      </a>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-muted">
                      Khách hàng chưa tải lên ảnh biên lai cho đơn này.
                    </p>
                  )}
                </div>
              )}

              {ALLOWED_STATUS_TRANSITIONS[selectedOrder.status].length > 0 && (
                <div className="mt-6 border-t border-rule pt-5">
                  <p className="text-xs font-medium text-muted">
                    Chuyển trạng thái
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {ALLOWED_STATUS_TRANSITIONS[selectedOrder.status].map(
                      (next) => (
                        <button
                          key={next}
                          type="button"
                          disabled={updatingId === selectedOrder.id}
                          onClick={() =>
                            handleStatusChange(selectedOrder.id, next)
                          }
                          className={`btn-compact ${
                            next === "cancelled"
                              ? "btn-secondary"
                              : "btn-primary"
                          }`}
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
