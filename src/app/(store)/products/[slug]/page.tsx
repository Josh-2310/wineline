import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartBox } from "@/components/AddToCartBox";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";
import { getProductBySlug, getRelatedProducts } from "@/lib/data";
import { formatVnd } from "@/lib/domain";

export const revalidate = 120;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.category_id, product.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs text-stone-500">
        <Link href="/menu" className="hover:text-stone-900">
          Menu rượu
        </Link>
        {product.category && (
          <>
            <span className="mx-2">/</span>
            <Link
              href={`/menu?category=${product.category.slug}`}
              className="hover:text-stone-900"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-stone-800">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="animate-fade-up border border-stone-200 bg-white">
          <ProductVisual
            imageUrl={product.image_url}
            name={product.name}
            categoryName={product.category?.name}
            aspect="detail"
            priority
          />
        </div>

        <div className="animate-fade-up delay-1">
          <p className="text-xs uppercase tracking-wider text-stone-500">
            {product.category?.name ?? "Rượu"} · {product.origin}
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-stone-900 sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-3 text-2xl font-semibold text-stone-900 tabular-nums">
            {formatVnd(product.price)}
          </p>

          <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-stone-200 py-4 text-sm">
            <div>
              <dt className="text-xs text-stone-500">Xuất xứ</dt>
              <dd className="mt-1 font-medium text-stone-900">{product.origin}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Dung tích</dt>
              <dd className="mt-1 font-medium text-stone-900 tabular-nums">
                {product.volume_ml} ml
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Nồng độ cồn</dt>
              <dd className="mt-1 font-medium text-stone-900 tabular-nums">
                {product.abv}% ABV
              </dd>
            </div>
          </dl>

          <AddToCartBox product={product} />

          <div className="mt-8 space-y-5 border-t border-stone-200 pt-6 text-sm leading-relaxed">
            <div>
              <h2 className="font-semibold text-stone-900">Mô tả hương vị</h2>
              <p className="mt-1 text-stone-600">
                {product.tasting_notes || "Đang cập nhật mô tả hương vị."}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-stone-900">Gợi ý kết hợp món ăn</h2>
              <p className="mt-1 text-stone-600">
                {product.food_pairing || "Phù hợp dùng kèm món chính theo khẩu vị."}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-stone-900">Hướng dẫn bảo quản</h2>
              <p className="mt-1 text-stone-600">
                {product.storage_guide ||
                  "Bảo quản nơi khô mát, tránh ánh nắng trực tiếp."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-stone-200 pt-10">
          <h2 className="text-lg font-semibold text-stone-900">
            Sản phẩm liên quan
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
