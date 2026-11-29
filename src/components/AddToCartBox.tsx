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
    <div className="mt-6 space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center border border-stone-300 bg-white">
          <button
            type="button"
            disabled={outOfStock || qty <= 1}
            onClick={() => setQty((n) => Math.max(1, n - 1))}
            aria-label="Giảm số lượng"
            className="px-3.5 py-2.5 text-sm text-stone-700 hover:bg-stone-100 disabled:text-stone-300"
          >
            −
          </button>
          <span className="w-10 text-center text-sm font-medium tabular-nums">
            {outOfStock ? 0 : qty}
          </span>
          <button
            type="button"
            disabled={outOfStock || qty >= product.stock}
            onClick={() => setQty((n) => Math.min(product.stock, n + 1))}
            aria-label="Tăng số lượng"
            className="px-3.5 py-2.5 text-sm text-stone-700 hover:bg-stone-100 disabled:text-stone-300"
          >
            +
          </button>
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className={`flex-1 px-6 py-2.5 text-sm font-medium sm:flex-none ${
            outOfStock
              ? "cursor-not-allowed border border-stone-200 bg-stone-200 text-stone-500"
              : added
                ? "border border-stone-900 bg-stone-900 text-white"
                : "btn-primary"
          }`}
        >
          {outOfStock
            ? "Tạm hết hàng"
            : added
              ? "Đã thêm vào giỏ ✓"
              : "Thêm vào giỏ hàng"}
        </button>

        {added && (
          <Link
            href="/cart"
            className="text-sm font-medium text-[#722F37] hover:underline"
          >
            Xem giỏ hàng →
          </Link>
        )}
      </div>

      <p className="text-xs text-stone-500 tabular-nums">
        {outOfStock
          ? "Sản phẩm hiện tạm hết hàng."
          : `Hiện còn ${product.stock} chai trong kho.`}
      </p>
    </div>
  );
}
