import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/data";
import { formatVnd, FREE_SHIPPING_THRESHOLD } from "@/lib/domain";

export const revalidate = 120;

const HERO_IMAGE_URL =
  process.env.NEXT_PUBLIC_HERO_IMAGE_URL?.trim() || "/images/hero-banner.jpg";

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);
  const featured = products.filter((p) => p.stock > 0).slice(0, 4);
  const countByCategory: Record<string, number> = {};
  for (const p of products) {
    countByCategory[p.category_id] = (countByCategory[p.category_id] ?? 0) + 1;
  }

  return (
    <div>
      {/* Hero Poster */}
      <section className="relative overflow-hidden border-b border-rule bg-ink text-accent-ink">
        <Image
          src={HERO_IMAGE_URL}
          alt="Wineline, hầm rượu vang và rượu mạnh"
          fill
          priority
          sizes="100vw"
          quality={85}
          unoptimized={HERO_IMAGE_URL.startsWith("http")}
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-scrim via-scrim-mid to-transparent"
          aria-hidden="true"
        />

        <div className="container relative z-[var(--z-raised)] flex min-h-[calc(94dvh-73px)] flex-col justify-end pb-16 pt-24 lg:pb-20">
          <div className="max-w-2xl">
            <h1 className="text-accent-ink">Giữ trọn vị rượu từ hầm lạnh.</h1>
            <p className="lead mt-5 text-accent-ink/90">
              Vang đỏ, vang trắng, whisky và gin ghi rõ vùng trồng.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/menu" className="btn-primary">
                Xem kệ rượu
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Catalogue Grid of Featured Bottles */}
      <section className="pb-[var(--section-gap)] pt-[var(--section-gap-s)]">
        <div className="container">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <h2 className="text-ink">Bốn chai sẵn trên kệ</h2>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-4 lg:col-span-6">
              <p className="lead text-ink-2">
                Mỗi chai kèm ghi chú hương vị và số lượng tồn kho thực tế.
              </p>
              <Link href="/menu" className="cellar-link text-sm">
                Mở toàn bộ kệ rượu
              </Link>
            </div>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(4,minmax(0,1fr))]">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Spore Shelf Rows for Wine & Spirits Categories */}
      <section className="border-t border-rule pb-[var(--section-gap)] pt-[var(--section-gap)]">
        <div className="container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-ink">Năm dòng rượu tiêu biểu</h2>
            <p className="lead mt-5 text-ink-2">
              Chọn theo cấu trúc vị, nồng độ cồn hoặc món chính trên bàn tối.
            </p>
            <div className="mt-8">
              <Link href="/menu" className="cellar-link text-sm">
                Lọc theo vùng trồng và mức giá
              </Link>
            </div>
          </div>

          <div className="divide-y divide-rule border-y border-rule lg:col-span-8">
            {categories.map((cat) => {
              const bottleCount = countByCategory[cat.id] ?? 0;
              return (
                <Link
                  key={cat.id}
                  href={`/menu?category=${cat.slug}`}
                  className="group flex flex-col gap-3 px-4 py-7 transition-colors duration-150 hover:bg-paper-2 sm:flex-row sm:items-baseline sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="text-2xl text-ink decoration-accent decoration-1 underline-offset-4 group-hover:underline">
                      {cat.name}
                    </h3>
                    <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-ink-2">
                      {cat.description}
                    </p>
                  </div>
                  <span className="figure-display shrink-0 text-xl text-ink-2">
                    {bottleCount} chai
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Spore One-Figure Grained Well (Cellar & Delivery Guarantee) */}
      <section className="pb-[var(--section-gap-s)]">
        <div className="container">
          <div className="well grained grid gap-12 p-8 sm:p-12 lg:grid-cols-12 lg:items-center lg:p-16">
            <div className="lg:col-span-5">
              <p className="price-figure text-[clamp(2.5rem,5vw,4.5rem)] leading-none">
                {formatVnd(FREE_SHIPPING_THRESHOLD)}
              </p>
              <p className="mt-4 max-w-[34ch] text-base text-ink-2">
                Miễn phí giao hàng tận nơi cho mọi đơn rượu từ mức giá này.
              </p>
            </div>

            <div className="divide-y divide-rule border-y border-rule lg:col-span-7">
              <div className="py-5">
                <h3 className="text-xl text-ink">Thông tin rõ ràng</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                  Ghi đủ xuất xứ, dung tích, nồng độ cồn, ghi chú hương vị và
                  cách bảo quản thực tế.
                </p>
              </div>
              <div className="py-5">
                <h3 className="text-xl text-ink">Bảo quản tiêu chuẩn</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                  Rượu vang lưu kho ổn định nhiệt độ hầm lạnh và đóng gói chống
                  sốc trước khi giao.
                </p>
              </div>
              <div className="py-5">
                <h3 className="text-xl text-ink">Đặt hàng gọn nhẹ</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                  Thanh toán khi nhận hàng hoặc chuyển khoản ngân hàng kèm ảnh
                  biên lai đối soát.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
