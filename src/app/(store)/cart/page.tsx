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
        className="container py-12 lg:py-16"
      >
        <div className="skeleton h-10 w-44" />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="well space-y-4 p-6 lg:col-span-8">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="space-y-2">
                  <div className="skeleton h-5 w-52" />
                  <div className="skeleton h-4 w-36" />
                </div>
                <div className="skeleton h-11 w-32 rounded-pill" />
              </div>
            ))}
          </div>
          <div className="well space-y-4 p-6 lg:col-span-4">
            <div className="skeleton h-6 w-40" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton mt-4 h-12 w-full rounded-pill" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12 lg:py-16">
      <div className="border-b border-rule pb-8">
        <h1 className="text-ink">Giỏ hàng</h1>
      </div>

      {items.length === 0 ? (
        <div className="well mt-10 p-12 text-center">
          <p className="text-base text-ink-2">Giỏ hàng của bạn đang trống.</p>
          <Link href="/menu" className="btn-primary mt-6">
            Xem kệ rượu
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="divide-y divide-rule border-y border-rule lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.product_id}
                className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-display text-2xl text-ink decoration-accent decoration-1 underline-offset-4 hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm text-muted tabular-nums">
                    {item.volume_ml} ml, {item.abv}% ABV, đơn giá{" "}
                    {formatVnd(item.price)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex min-h-11 items-center rounded-pill border border-ink-2 bg-paper-2 px-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.product_id, item.quantity - 1)
                      }
                      aria-label="Giảm số lượng"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill text-sm text-ink transition-colors duration-150 hover:bg-paper-3"
                    >
                      −
                    </button>
                    <span className="w-9 text-center text-sm font-medium text-ink tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        updateQuantity(item.product_id, item.quantity + 1)
                      }
                      aria-label="Tăng số lượng"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill text-sm text-ink transition-colors duration-150 hover:bg-paper-3 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      +
                    </button>
                  </div>

                  <p className="price-figure w-32 text-right text-xl">
                    {formatVnd(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.product_id)}
                    className="cellar-link text-xs text-muted"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="well grained h-fit p-6 sm:p-8 lg:col-span-4">
            <h2 className="text-2xl text-ink">Tóm tắt đơn hàng</h2>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between text-ink-2">
                <dt>Tạm tính</dt>
                <dd className="tabular-nums text-ink">{formatVnd(subtotal)}</dd>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-ink-2">
                  <dt>
                    Ưu đãi {tierInfo.label} (giảm{" "}
                    {Math.round(tierInfo.discountRate * 100)}%)
                  </dt>
                  <dd className="price-figure text-base">
                    −{formatVnd(discountAmount)}
                  </dd>
                </div>
              )}

              <div className="flex justify-between text-ink-2">
                <dt>Phí giao hàng</dt>
                <dd className="tabular-nums text-ink">
                  {shippingFee === 0
                    ? tierInfo.freeShipping
                      ? `Miễn phí (${tierInfo.label})`
                      : "Miễn phí"
                    : formatVnd(shippingFee)}
                </dd>
              </div>

              <div className="flex items-baseline justify-between border-t border-rule pt-4">
                <dt className="text-base font-medium text-ink">Tổng cộng</dt>
                <dd className="price-figure text-2xl">{formatVnd(total)}</dd>
              </div>
            </dl>

            {shippingFee > 0 && (
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Miễn phí giao hàng cho đơn từ{" "}
                {formatVnd(FREE_SHIPPING_THRESHOLD)} hoặc thành viên VIP và
                SVIP.
              </p>
            )}

            <div className="mt-6 space-y-3">
              <Link href="/checkout" className="btn-primary w-full">
                Tiến hành thanh toán
              </Link>
              <Link
                href="/menu"
                className="btn-secondary btn-compact w-full"
              >
                Tiếp tục chọn rượu
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
