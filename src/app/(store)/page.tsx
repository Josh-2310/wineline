import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/data";
import {
  createServerSupabase,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Dán link ảnh nền trang chủ vào chuỗi bên dưới (hoặc đặt NEXT_PUBLIC_HERO_IMAGE_URL trong .env.local)
const HERO_IMAGE_URL =
  process.env.NEXT_PUBLIC_HERO_IMAGE_URL?.trim() || "";

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);
  let isSignedIn = false;
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    const { data } = await supabase.auth.getUser();
    isSignedIn = Boolean(data.user);
  }
  const featured = products.filter((p) => p.stock > 0).slice(0, 4);

  return (
    <div>
      {/* Hero banner */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-stone-900 text-white">
        {HERO_IMAGE_URL ? (
          <>
            <img
              src={HERO_IMAGE_URL}
              alt="WineLite banner"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/60 to-stone-950/30"
              aria-hidden="true"
            />
          </>
        ) : (
          <div
            className="absolute inset-0 bg-gradient-to-br from-stone-900 via-[#2a181b] to-stone-800"
            aria-hidden="true"
          />
        )}

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-widest text-stone-300">
              WineLite · Danh mục tuyển chọn
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Chọn đúng chai rượu, không rườm rà.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-stone-200">
              WineLite tuyển chọn vang đỏ, vang trắng, whisky, gin và rượu trái
              cây dễ uống với thông tin minh bạch về xuất xứ, nồng độ cồn, hương
              vị và gợi ý kết hợp món ăn.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className="btn-primary px-5 py-2.5 text-sm font-medium"
              >
                Xem Menu rượu
              </Link>
              {!isSignedIn && (
                <>
                  <Link
                    href="/register"
                    className="border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:border-white hover:bg-white hover:text-stone-900 active:scale-[0.98]"
                  >
                    Đăng ký tài khoản
                  </Link>
                  <Link
                    href="/login"
                    className="border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:border-white hover:bg-white hover:text-stone-900 active:scale-[0.98]"
                  >
                    Đăng nhập
                  </Link>
                </>
              )}
              <Link
                href="/support"
                className="border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:border-white hover:bg-white hover:text-stone-900 active:scale-[0.98]"
              >
                Hỗ trợ &amp; FAQ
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
            className="text-sm font-medium text-[#722F37] hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/menu?category=${cat.slug}`}
              className="flex flex-col justify-between border border-stone-200 bg-white p-4 hover:border-stone-400"
            >
              <div>
                <h3 className="text-sm font-semibold text-stone-900">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  {cat.description}
                </p>
              </div>
              <span className="mt-4 text-xs font-medium text-[#722F37]">
                Duyệt dòng này →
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
            className="text-sm font-medium text-[#722F37] hover:underline"
          >
            Tới Menu rượu →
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
