import { OrdersManager } from "@/components/admin/OrdersManager";
import {
  createServerSupabase,
  createServiceSupabase,
} from "@/lib/supabase/server";
import type { Order } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  const rawOrders = (data ?? []) as Order[];

  // Ký URL tạm thời (1 giờ) cho ảnh bill lưu trong bucket riêng tư transfer-bills
  const hasBills = rawOrders.some((o) => Boolean(o.transfer_bill_url));
  let orders = rawOrders;

  if (hasBills && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const service = createServiceSupabase();
    orders = await Promise.all(
      rawOrders.map(async (order) => {
        if (!order.transfer_bill_url) return order;
        const { data: signed } = await service.storage
          .from("transfer-bills")
          .createSignedUrl(order.transfer_bill_url, 3600);
        return {
          ...order,
          transfer_bill_signed_url: signed?.signedUrl ?? null,
        };
      })
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">Duyệt đơn hàng</h1>
        <p className="mt-1 text-sm text-stone-600">
          Xem chi tiết từng đơn, kiểm tra ảnh bill chuyển khoản và cập nhật trạng thái xử lý.
        </p>
      </div>

      <OrdersManager initialOrders={orders} />
    </div>
  );
}
