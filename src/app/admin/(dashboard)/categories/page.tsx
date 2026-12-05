import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Category } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  const categories = (data ?? []) as Category[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">
          Quản lý danh mục rượu
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Thêm mới, sắp xếp thứ tự hoặc chỉnh sửa mô tả cho các dòng rượu.
        </p>
      </div>

      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
