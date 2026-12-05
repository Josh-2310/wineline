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
      : "Sẵn trên kệ";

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
    <article className="well flex flex-col p-5 transition-colors duration-150 hover:bg-paper-3">
      <Link href={`/products/${product.slug}`} className="block">
        <ProductVisual
          imageUrl={product.image_url}
          name={product.name}
          categoryName={product.category?.name}
        />
      </Link>

      <div className="mt-5 flex flex-1 flex-col">
        <h3 className="text-xl leading-snug text-ink">
          <Link
            href={`/products/${product.slug}`}
            className="decoration-accent decoration-1 underline-offset-4 hover:underline"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 text-sm text-ink-2">
          <span>{product.category?.name ?? "Rượu"}</span>,{" "}
          <span className="italic">{product.origin}</span>
        </p>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted tabular-nums">
          <span>
            {product.volume_ml} ml, {product.abv}% ABV
          </span>
          <span>{stockText}</span>
        </div>

        <div className="mt-auto border-t border-rule pt-4">
          <p className="price-figure mt-1 text-2xl">
            {formatVnd(product.price)}
          </p>

          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleQuickAdd}
              className={`btn-compact flex-1 ${
                added ? "btn-secondary" : "btn-primary"
              }`}
            >
              {outOfStock ? "Hết hàng" : added ? "Đã thêm vào giỏ" : "Thêm vào giỏ"}
            </button>
            <Link
              href={`/products/${product.slug}`}
              className="cellar-link px-2 py-2 text-sm"
            >
              Chi tiết
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
