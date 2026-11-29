import { ProductsManager } from "@/components/admin/ProductsManager";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Category, Product } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const supabase = await createServerSupabase();
  const [{ data: productsData }, { data: categoriesData }] = await Promise.all([
    supabase
      .from("products")
      .select("*, category:categories(id, name, slug)")
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  const products = ((productsData ?? []) as Product[]).map((p) => ({
    ...p,
    abv: Number(p.abv),
  }));
  const categories = (categoriesData ?? []) as Category[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">
          Quản lý sản phẩm
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Thêm mới, cập nhật tồn kho, ẩn/hiện hoặc xóa sản phẩm khỏi danh mục.
        </p>
      </div>

      <ProductsManager initialProducts={products} categories={categories} />
    </div>
  );
}
