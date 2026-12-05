"use client";

import { useState } from "react";
import {
  aggregateRevenue,
  formatVnd,
  PAYMENT_METHOD_LABELS,
} from "@/lib/domain";
import type { Order } from "@/types";

export function RevenueView({ completedOrders }: { completedOrders: Order[] }) {
  const [granularity, setGranularity] = useState<"day" | "month">("day");

  const buckets = aggregateRevenue(completedOrders, granularity);
  const maxRevenue = buckets.reduce((max, b) => Math.max(max, b.revenue), 0);
  const totalRevenue = completedOrders.reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-8">
      <div className="well grained flex flex-wrap items-end justify-between gap-6 p-6 sm:p-8">
        <div>
          <p className="text-xs font-medium text-muted">
            Tổng doanh thu đơn hoàn tất
          </p>
          <p className="price-figure mt-2 text-4xl">
            {formatVnd(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-muted tabular-nums">
            {completedOrders.length} đơn hoàn tất
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={granularity === "day"}
            onClick={() => setGranularity("day")}
            className={`chip ${granularity === "day" ? "chip-active" : ""}`}
          >
            Theo ngày
          </button>
          <button
            type="button"
            aria-pressed={granularity === "month"}
            onClick={() => setGranularity("month")}
            className={`chip ${granularity === "month" ? "chip-active" : ""}`}
          >
            Theo tháng
          </button>
        </div>
      </div>

      <section className="well p-6">
        <h2 className="text-2xl text-ink">
          Doanh thu {granularity === "day" ? "theo ngày" : "theo tháng"}
        </h2>

        {buckets.length === 0 ? (
          <p className="mt-5 text-sm text-muted">
            Chưa có đơn hàng hoàn tất nào.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {buckets.map((bucket) => {
              const widthPct =
                maxRevenue > 0
                  ? Math.max(4, Math.round((bucket.revenue / maxRevenue) * 100))
                  : 0;
              return (
                <div key={bucket.period} className="space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium text-ink tabular-nums">
                      {bucket.period}
                    </span>
                    <span className="text-xs text-muted tabular-nums">
                      {bucket.orderCount} đơn,{" "}
                      <strong className="font-medium text-ink">
                        {formatVnd(bucket.revenue)}
                      </strong>
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-pill bg-paper-3">
                    <div
                      className="h-2.5 rounded-pill bg-accent"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl text-ink">Danh sách đơn đã hoàn tất</h2>

        {completedOrders.length === 0 ? (
          <p className="well p-8 text-sm text-muted">Chưa có dữ liệu.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-rule text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">
                    Mã đơn
                  </th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">
                    Ngày đặt
                  </th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">
                    Khách hàng
                  </th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">
                    Thanh toán
                  </th>
                  <th className="px-4 py-3 text-right font-medium whitespace-nowrap">
                    Doanh thu
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule border-b border-rule">
                {completedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors duration-150 hover:bg-paper-2"
                  >
                    <td className="px-4 py-4 font-medium text-ink tabular-nums">
                      {order.order_code}
                    </td>
                    <td className="px-4 py-4 text-xs text-muted tabular-nums">
                      {new Date(order.created_at).toLocaleString("vi-VN")}
                    </td>
                    <td className="px-4 py-4 text-ink-2">
                      {order.customer_name}
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-2">
                      {PAYMENT_METHOD_LABELS[order.payment_method]}
                    </td>
                    <td className="price-figure px-4 py-4 text-right text-base">
                      {formatVnd(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
