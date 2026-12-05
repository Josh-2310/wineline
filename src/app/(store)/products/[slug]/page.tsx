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
    <div className="container py-12 lg:py-16">
      <nav aria-label="Đường dẫn" className="text-sm text-muted">
        <Link href="/menu" className="cellar-link">
          Kệ rượu
        </Link>
        {product.category && (
          <>
            <span className="mx-2 text-rule">/</span>
            <Link
              href={`/menu?category=${product.category.slug}`}
              className="cellar-link"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span className="mx-2 text-rule">/</span>
        <span className="text-ink-2">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 md:grid-cols-[repeat(2,minmax(0,1fr))] lg:gap-16">
        <div className="well p-6">
          <ProductVisual
            imageUrl={product.image_url}
            name={product.name}
            categoryName={product.category?.name}
            aspect="detail"
            priority
          />
        </div>

        <div>
          <h1 className="text-4xl text-ink sm:text-5xl">{product.name}</h1>

          <p className="mt-3 text-base text-ink-2">
            <span>{product.category?.name ?? "Rượu"}</span>,{" "}
            <span className="italic">{product.origin}</span>
          </p>

          <p className="price-figure mt-5 text-4xl">
            {formatVnd(product.price)}
          </p>

          <dl className="mt-8 grid grid-cols-3 gap-6 border-y border-rule py-5 text-sm">
            <div>
              <dt className="font-medium text-muted">Xuất xứ</dt>
              <dd className="mt-1 text-base text-ink">{product.origin}</dd>
            </div>
            <div>
              <dt className="font-medium text-muted">Dung tích</dt>
              <dd className="mt-1 text-base text-ink tabular-nums">
                {product.volume_ml} ml
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted">Nồng độ cồn</dt>
              <dd className="mt-1 text-base text-ink tabular-nums">
                {product.abv}% ABV
              </dd>
            </div>
          </dl>

          <AddToCartBox product={product} />

          <div className="mt-10 divide-y divide-rule border-t border-rule text-base leading-relaxed">
            <div className="py-5">
              <h2 className="text-xl text-ink">Mô tả hương vị</h2>
              <p className="mt-2 text-ink-2">
                {product.tasting_notes || "Đang cập nhật mô tả hương vị."}
              </p>
            </div>

            <div className="py-5">
              <h2 className="text-xl text-ink">Gợi ý món ăn kèm</h2>
              <p className="mt-2 text-ink-2">
                {product.food_pairing || "Phù hợp dùng kèm món chính theo khẩu vị."}
              </p>
            </div>

            <div className="py-5">
              <h2 className="text-xl text-ink">Hướng dẫn bảo quản</h2>
              <p className="mt-2 text-ink-2">
                {product.storage_guide ||
                  "Bảo quản nơi khô mát, tránh ánh nắng trực tiếp."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-rule pt-14">
          <h2 className="text-ink">Cùng dòng trên kệ</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(4,minmax(0,1fr))]">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
