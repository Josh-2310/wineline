"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import type { Product } from "@/types";

export function AddToCartBox({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem(
      {
        product_id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        volume_ml: product.volume_ml,
        abv: product.abv,
        stock: product.stock,
        image_url: product.image_url,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="mt-8 space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="inline-flex min-h-[52px] items-center rounded-pill border border-ink-2 bg-paper-2 px-2">
          <button
            type="button"
            disabled={outOfStock || qty <= 1}
            onClick={() => setQty((n) => Math.max(1, n - 1))}
            aria-label="Giảm số lượng"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill text-base text-ink transition-colors duration-150 hover:bg-paper-3 disabled:cursor-not-allowed disabled:opacity-45"
          >
            −
          </button>
          <span className="w-10 text-center text-base font-medium text-ink tabular-nums">
            {outOfStock ? 0 : qty}
          </span>
          <button
            type="button"
            disabled={outOfStock || qty >= product.stock}
            onClick={() => setQty((n) => Math.min(product.stock, n + 1))}
            aria-label="Tăng số lượng"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill text-base text-ink transition-colors duration-150 hover:bg-paper-3 disabled:cursor-not-allowed disabled:opacity-45"
          >
            +
          </button>
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className={`flex-1 sm:flex-none ${
            added ? "btn-secondary" : "btn-primary"
          }`}
        >
          {outOfStock
            ? "Tạm hết hàng"
            : added
              ? "Đã thêm vào giỏ"
              : "Thêm vào giỏ hàng"}
        </button>

        {added && (
          <Link href="/cart" className="cellar-link text-sm">
            Mở giỏ hàng
          </Link>
        )}
      </div>

      <p className="text-sm text-muted tabular-nums">
        {outOfStock
          ? "Sản phẩm hiện tạm hết hàng."
          : `Hiện còn ${product.stock} chai trong hầm bảo quản.`}
      </p>
    </div>
  );
}
