"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import {
  formatVnd,
  FREE_SHIPPING_THRESHOLD,
  MEMBERSHIP_CONFIG,
} from "@/lib/domain";

export default function CartPage() {
  const {
    items,
    ready,
    membershipTier,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    updateQuantity,
    removeItem,
  } = useCart();

  const tierInfo = MEMBERSHIP_CONFIG[membershipTier];

  if (!ready) {
    return (
      <div
        role="status"
        aria-label="Đang tải giỏ hàng"
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6"
      >
        <div className="skeleton h-7 w-36" />
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 border border-stone-200 bg-white p-5 lg:col-span-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-4 py-2">
                <div className="space-y-2">
                  <div className="skeleton h-4 w-48" />
                  <div className="skeleton h-3 w-32" />
                </div>
                <div className="skeleton h-8 w-28" />
              </div>
            ))}
          </div>
          <div className="space-y-3 border border-stone-200 bg-white p-5">
            <div className="skeleton h-5 w-32" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton mt-4 h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold text-stone-900">Giỏ hàng</h1>

      {items.length === 0 ? (
        <div className="mt-6 border border-stone-200 bg-white p-10 text-center">
          <p className="text-sm text-stone-600">Giỏ hàng của bạn đang trống.</p>
          <Link
            href="/menu"
            className="btn-primary mt-4 inline-block px-5 py-2.5 text-sm font-medium"
          >
            Xem Menu rượu
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="divide-y divide-stone-200 border border-stone-200 bg-white lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.product_id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-medium text-stone-900 hover:text-[#722F37]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-stone-500 tabular-nums">
                    {item.volume_ml}ml · {item.abv}% ABV · {formatVnd(item.price)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center border border-stone-300">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.product_id, item.quantity - 1)
                      }
                      aria-label="Giảm số lượng"
                      className="px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
                    >
                      −
                    </button>
                    <span className="w-9 text-center text-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        updateQuantity(item.product_id, item.quantity + 1)
                      }
                      aria-label="Tăng số lượng"
                      className="px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100 disabled:text-stone-300"
                    >
                      +
                    </button>
                  </div>

                  <p className="w-28 text-right text-sm font-medium text-stone-900 tabular-nums">
                    {formatVnd(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.product_id)}
                    className="text-xs text-stone-500 hover:text-stone-900"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit border border-stone-200 bg-white p-5">
            <h2 className="text-base font-semibold text-stone-900">
              Tóm tắt đơn hàng
            </h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <dt>Tạm tính</dt>
                <dd className="tabular-nums text-stone-900">
                  {formatVnd(subtotal)}
                </dd>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-[#722F37]">
                  <dt>
                    Ưu đãi {tierInfo.label} (−{Math.round(tierInfo.discountRate * 100)}%)
                  </dt>
                  <dd className="tabular-nums">−{formatVnd(discountAmount)}</dd>
                </div>
              )}

              <div className="flex justify-between text-stone-600">
                <dt>Phí giao hàng</dt>
                <dd className="tabular-nums text-stone-900">
                  {shippingFee === 0
                    ? tierInfo.freeShipping
                      ? `Miễn phí (${tierInfo.label})`
                      : "Miễn phí"
                    : formatVnd(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-semibold text-stone-900">
                <dt>Tổng cộng</dt>
                <dd className="tabular-nums">{formatVnd(total)}</dd>
              </div>
            </dl>

            {shippingFee > 0 && (
              <p className="mt-3 text-xs text-stone-500">
                Miễn phí giao hàng cho đơn từ {formatVnd(FREE_SHIPPING_THRESHOLD)}{" "}
                hoặc thành viên VIP/SVIP.
              </p>
            )}

            <Link
              href="/checkout"
              className="btn-primary mt-5 block w-full py-2.5 text-center text-sm font-medium"
            >
              Tiến hành thanh toán
            </Link>
            <Link
              href="/menu"
              className="btn-secondary mt-2.5 block w-full py-2 text-center text-xs font-medium"
            >
              Tiếp tục chọn rượu
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
