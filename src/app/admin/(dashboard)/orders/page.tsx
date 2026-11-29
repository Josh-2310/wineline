import { OrdersManager } from "@/components/admin/OrdersManager";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Order } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  const orders = (data ?? []) as Order[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">Duyệt đơn hàng</h1>
        <p className="mt-1 text-sm text-stone-600">
          Xem chi tiết từng đơn và cập nhật trạng thái xử lý.
        </p>
      </div>

      <OrdersManager initialOrders={orders} />
    </div>
  );
}
