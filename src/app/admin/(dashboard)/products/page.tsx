import { ProductsManager } from "@/components/admin/ProductsManager";
import { ADMIN_PAGE_SIZE, getAdminProductsSlice } from "@/lib/admin-data";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Category } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const supabase = await createServerSupabase();
  const [firstSlice, { data: categoriesData }] = await Promise.all([
    getAdminProductsSlice(0, ADMIN_PAGE_SIZE),
    supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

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

      <ProductsManager
        initialProducts={firstSlice.items}
        initialTotal={firstSlice.total}
        categories={categories}
      />
    </div>
  );
}
