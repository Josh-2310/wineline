import { OrdersManager } from "@/components/admin/OrdersManager";
import {
  ADMIN_PAGE_SIZE,
  getAdminOrdersSlice,
  getAdminOrderStatusCounts,
} from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const [firstSlice, statusCounts] = await Promise.all([
    getAdminOrdersSlice(0, ADMIN_PAGE_SIZE),
    getAdminOrderStatusCounts(),
  ]);

  return (
    <div className="space-y-8">
      <div className="border-b border-rule pb-6">
        <h1 className="text-4xl text-ink">Duyệt đơn hàng</h1>
        <p className="mt-2 text-sm text-ink-2">
          Xem chi tiết từng đơn, kiểm tra ảnh biên lai chuyển khoản và cập nhật trạng thái xử lý.
        </p>
      </div>

      <OrdersManager
        initialOrders={firstSlice.items}
        initialTotal={firstSlice.total}
        initialStatusCounts={statusCounts}
      />
    </div>
  );
}
