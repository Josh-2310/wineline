import { RevenueView } from "@/components/admin/RevenueView";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Order } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminRevenuePage() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("orders")
    .select("*")
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  const completedOrders = (data ?? []) as Order[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">
          Quản lý doanh thu
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Thống kê doanh thu theo ngày/tháng từ các đơn hàng đã hoàn tất.
        </p>
      </div>

      <RevenueView completedOrders={completedOrders} />
    </div>
  );
}
