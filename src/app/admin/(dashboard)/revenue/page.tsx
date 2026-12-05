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
    <div className="space-y-8">
      <div className="border-b border-rule pb-6">
        <h1 className="text-4xl text-ink">Doanh thu hầm rượu</h1>
        <p className="mt-2 text-sm text-ink-2">
          Thống kê doanh thu theo ngày và theo tháng từ các đơn hàng đã hoàn tất.
        </p>
      </div>

      <RevenueView completedOrders={completedOrders} />
    </div>
  );
}
