import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/data";

export const revalidate = 120;

// Có thể ghi đè ảnh nền banner bằng NEXT_PUBLIC_HERO_IMAGE_URL trong .env.local
const HERO_IMAGE_URL =
  process.env.NEXT_PUBLIC_HERO_IMAGE_URL?.trim() || "/images/hero-banner.jpg";

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);
  const featured = products.filter((p) => p.stock > 0).slice(0, 4);

  return (
    <div>
      {/* Hero banner */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-stone-900 text-white">
        <Image
          src={HERO_IMAGE_URL}
          alt="WineLine — Bộ sưu tập rượu vang & rượu mạnh tuyển chọn"
          fill
          priority
          sizes="100vw"
          quality={80}
          className="hero-bg-zoom object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/55 to-stone-950/20"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-xl">
            <p className="animate-fade-up text-xs uppercase tracking-widest text-stone-300">
              WineLine · Bộ sưu tập tuyển chọn
            </p>
            <h1 className="animate-fade-up delay-1 mt-3 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
              Hương vị nguyên bản cho những khoảnh khắc đáng nhớ.
            </h1>
            <p className="animate-fade-up delay-2 mt-4 text-base leading-relaxed text-stone-200">
              Vang đỏ, vang trắng, whisky và rượu mạnh tuyển chọn với nguồn gốc
              minh bạch, mô tả hương vị chuẩn xác và bảo quản đúng nhiệt độ.
            </p>
            <div className="animate-fade-up delay-3 mt-8">
              <Link
                href="/menu"
                className="btn-primary inline-block px-7 py-3 text-sm font-medium"
              >
                Mua ngay
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="border-b border-stone-200">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">
              Thông tin rõ ràng
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Mỗi chai đều ghi rõ xuất xứ, dung tích, nồng độ cồn, ghi chú hương
              vị và cách bảo quản thực tế.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-stone-900">
              Bảo quản tiêu chuẩn
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Rượu vang được lưu kho ổn định nhiệt độ và đóng gói chống sốc cẩn
              thận trước khi giao.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-stone-900">
              Đặt hàng gọn nhẹ
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Hỗ trợ thanh toán COD hoặc chuyển khoản kèm ảnh bill, miễn phí
              giao hàng cho đơn từ 1.500.000 ₫.
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold text-stone-900">
            Các dòng rượu tiêu biểu
          </h2>
          <Link
            href="/menu"
            className="group inline-flex items-center gap-1 text-sm font-medium text-[#722F37]"
          >
            <span className="group-hover:underline">Xem tất cả</span>
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/menu?category=${cat.slug}`}
              className="card-interactive group flex flex-col justify-between border border-stone-200 bg-white p-4"
            >
              <div>
                <h3 className="text-sm font-semibold text-stone-900 transition-colors group-hover:text-[#722F37]">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  {cat.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#722F37]">
                <span>Duyệt dòng này</span>
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured bottles */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold text-stone-900">
            Gợi ý nổi bật
          </h2>
          <Link
            href="/menu"
            className="group inline-flex items-center gap-1 text-sm font-medium text-[#722F37]"
          >
            <span className="group-hover:underline">Tới Menu rượu</span>
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
