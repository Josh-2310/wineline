"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { ProductVisual } from "./ProductVisual";
import { formatVnd, LOW_STOCK_THRESHOLD } from "@/lib/domain";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;
  const stockText = outOfStock
    ? "Hết hàng"
    : product.stock <= LOW_STOCK_THRESHOLD
      ? `Còn ${product.stock} chai`
      : "Còn hàng";

  function handleQuickAdd() {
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
      1
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="card-interactive animate-fade-up group flex flex-col border border-stone-200 bg-white">
      <Link href={`/products/${product.slug}`} className="block overflow-hidden">
        <ProductVisual
          imageUrl={product.image_url}
          name={product.name}
          categoryName={product.category?.name}
        />
      </Link>

      <div className="flex flex-1 flex-col bg-[#f8f8f8] p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
          <span>
            {product.category?.name ?? "Rượu"} · {product.origin}
          </span>
          <span className={outOfStock ? "text-stone-400" : "text-stone-600"}>
            {stockText}
          </span>
        </div>

        <h3 className="mt-1.5 text-base font-medium leading-snug text-stone-900">
          <Link
            href={`/products/${product.slug}`}
            className="transition-colors group-hover:text-[#722F37] hover:text-[#722F37]"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1 text-xs text-stone-500 tabular-nums">
          {product.volume_ml}ml · {product.abv}% ABV
        </p>

        <div className="mt-auto pt-4">
          <p className="text-base font-semibold text-stone-900 tabular-nums">
            {formatVnd(product.price)}
          </p>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleQuickAdd}
              className={`flex-1 px-3 py-2 text-xs font-medium ${
                outOfStock
                  ? "cursor-not-allowed border border-stone-200 bg-stone-100 text-stone-400"
                  : added
                    ? "border border-stone-900 bg-stone-900 text-white"
                    : "btn-primary"
              }`}
            >
              {outOfStock ? "Hết hàng" : added ? "Đã thêm ✓" : "Thêm vào giỏ"}
            </button>
            <Link
              href={`/products/${product.slug}`}
              className="btn-secondary px-3 py-2 text-xs font-medium"
            >
              Chi tiết
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
