"use client";

import { useState } from "react";
import { aggregateRevenue, formatVnd, PAYMENT_METHOD_LABELS } from "@/lib/domain";
import type { Order } from "@/types";

export function RevenueView({ completedOrders }: { completedOrders: Order[] }) {
  const [granularity, setGranularity] = useState<"day" | "month">("day");

  const buckets = aggregateRevenue(completedOrders, granularity);
  const maxRevenue = buckets.reduce((max, b) => Math.max(max, b.revenue), 0);
  const totalRevenue = completedOrders.reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border border-stone-200 bg-white p-5">
        <div>
          <p className="text-xs text-stone-500">Tổng doanh thu đơn hoàn tất</p>
          <p className="mt-1 text-2xl font-semibold text-stone-900 tabular-nums">
            {formatVnd(totalRevenue)}
          </p>
          <p className="mt-0.5 text-xs text-stone-500 tabular-nums">
            {completedOrders.length} đơn hoàn tất
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setGranularity("day")}
            className={`border px-3 py-1.5 text-xs font-medium ${
              granularity === "day"
                ? "border-[#722F37] bg-[#722F37] text-white"
                : "border-stone-300 bg-white text-stone-700"
            }`}
          >
            Theo ngày
          </button>
          <button
            type="button"
            onClick={() => setGranularity("month")}
            className={`border px-3 py-1.5 text-xs font-medium ${
              granularity === "month"
                ? "border-[#722F37] bg-[#722F37] text-white"
                : "border-stone-300 bg-white text-stone-700"
            }`}
          >
            Theo tháng
          </button>
        </div>
      </div>

      {/* Period breakdown */}
      <section className="border border-stone-200 bg-white p-5">
        <h2 className="text-base font-semibold text-stone-900">
          Doanh thu {granularity === "day" ? "theo ngày" : "theo tháng"}
        </h2>

        {buckets.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">
            Chưa có đơn hàng hoàn tất nào.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {buckets.map((bucket) => {
              const widthPct =
                maxRevenue > 0
                  ? Math.max(4, Math.round((bucket.revenue / maxRevenue) * 100))
                  : 0;
              return (
                <div key={bucket.period} className="space-y-1 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium text-stone-800 tabular-nums">
                      {bucket.period}
                    </span>
                    <span className="text-xs text-stone-600 tabular-nums">
                      {bucket.orderCount} đơn ·{" "}
                      <strong className="text-stone-900">
                        {formatVnd(bucket.revenue)}
                      </strong>
                    </span>
                  </div>
                  <div className="h-2 w-full bg-stone-100">
                    <div
                      className="h-2 bg-[#722F37]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Completed orders list */}
      <section className="overflow-x-auto border border-stone-200 bg-white">
        <div className="border-b border-stone-200 px-5 py-4">
          <h2 className="text-base font-semibold text-stone-900">
            Danh sách đơn đã hoàn tất
          </h2>
        </div>

        {completedOrders.length === 0 ? (
          <p className="p-5 text-sm text-stone-500">Chưa có dữ liệu.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-4 py-3 font-medium">Mã đơn</th>
                <th className="px-4 py-3 font-medium">Ngày đặt</th>
                <th className="px-4 py-3 font-medium">Khách hàng</th>
                <th className="px-4 py-3 font-medium">Thanh toán</th>
                <th className="px-4 py-3 text-right font-medium">Doanh thu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {completedOrders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {order.order_code}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600 tabular-nums">
                    {new Date(order.created_at).toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-3 text-stone-700">
                    {order.customer_name}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600">
                    {PAYMENT_METHOD_LABELS[order.payment_method]}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">
                    {formatVnd(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
