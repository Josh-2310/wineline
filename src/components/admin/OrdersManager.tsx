"use client";

import { useState } from "react";
import {
  ALLOWED_STATUS_TRANSITIONS,
  formatVnd,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/domain";
import type { Order, OrderStatus } from "@/types";

const FILTER_OPTIONS: Array<{ value: "all" | OrderStatus; label: string }> = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chờ duyệt" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "processing", label: "Đang xử lý" },
  { value: "completed", label: "Hoàn tất" },
  { value: "cancelled", label: "Đã hủy" },
];

export function OrdersManager({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialOrders[0]?.id ?? null
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visibleOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const selectedOrder =
    visibleOrders.find((o) => o.id === selectedId) ?? visibleOrders[0] ?? null;

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setError(null);
    setUpdatingId(orderId);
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
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilter(opt.value)}
            className={`border px-3 py-1.5 text-xs font-medium ${
              filter === opt.value
                ? "border-[#722F37] bg-[#722F37] text-white"
                : "border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
          {error}
        </p>
      )}

      {visibleOrders.length === 0 ? (
        <div className="border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          Không có đơn hàng nào trong trạng thái này.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Orders table */}
          <div className="overflow-x-auto border border-stone-200 bg-white lg:col-span-3">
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
                {visibleOrders.map((order) => {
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

          {/* Selected order detail */}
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
                          className={`px-3 py-1.5 text-xs font-medium ${
                            next === "cancelled"
                              ? "border border-stone-300 text-stone-700 hover:bg-stone-100"
                              : "bg-[#722F37] text-white hover:bg-[#5c252c]"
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
