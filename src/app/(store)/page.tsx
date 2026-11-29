import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/data";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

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
      {/* Hero */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-widest text-stone-500">
              WineLite · Danh mục tuyển chọn
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Chọn đúng chai rượu, không rườm rà.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-stone-600">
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
                    className="btn-secondary px-5 py-2.5 text-sm font-medium"
                  >
                    Đăng ký tài khoản
                  </Link>
                  <Link
                    href="/login"
                    className="btn-secondary px-5 py-2.5 text-sm font-medium"
                  >
                    Đăng nhập
                  </Link>
                </>
              )}
              <Link
                href="/support"
                className="btn-secondary px-5 py-2.5 text-sm font-medium"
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
              Hỗ trợ thanh toán COD hoặc chuyển khoản, miễn phí giao hàng cho
              đơn từ 1.500.000 ₫.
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
