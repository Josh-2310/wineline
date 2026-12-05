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
    <div className="space-y-8">
      <div className="border-b border-rule pb-6">
        <h1 className="text-4xl text-ink">Quản lý sản phẩm</h1>
        <p className="mt-2 text-sm text-ink-2">
          Thêm mới, điều chỉnh tồn kho, ẩn hoặc hiện chai rượu trên kệ bán hàng.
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
