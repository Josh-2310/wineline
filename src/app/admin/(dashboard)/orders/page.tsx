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

  // Ký URL hàng loạt (1 request duy nhất) cho ảnh bill lưu trong bucket riêng tư transfer-bills
  const billPaths = Array.from(
    new Set(
      rawOrders
        .map((o) => o.transfer_bill_url)
        .filter((p): p is string => Boolean(p))
    )
  );
  let orders = rawOrders;

  if (billPaths.length > 0 && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const service = createServiceSupabase();
    const { data: signedList } = await service.storage
      .from("transfer-bills")
      .createSignedUrls(billPaths, 3600);

    const signedMap = new Map<string, string>();
    for (const item of signedList ?? []) {
      if (item.path && item.signedUrl) {
        signedMap.set(item.path, item.signedUrl);
      }
    }

    orders = rawOrders.map((order) => ({
      ...order,
      transfer_bill_signed_url: order.transfer_bill_url
        ? signedMap.get(order.transfer_bill_url) ?? null
        : null,
    }));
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
