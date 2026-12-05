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
    <div className="space-y-8">
      <div className="border-b border-rule pb-6">
        <h1 className="text-4xl text-ink">Danh mục rượu</h1>
        <p className="mt-2 text-sm text-ink-2">
          Thêm mới, sắp xếp thứ tự hoặc cập nhật mô tả cho từng dòng rượu trên kệ.
        </p>
      </div>

      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
