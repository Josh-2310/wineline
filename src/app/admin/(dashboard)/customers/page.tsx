import { CustomersManager } from "@/components/admin/CustomersManager";
import { ADMIN_PAGE_SIZE, getAdminCustomersSlice } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return (
      <div className="border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        Thiếu <code>SUPABASE_SERVICE_ROLE_KEY</code> để tải danh sách khách hàng.
      </div>
    );
  }

  const firstSlice = await getAdminCustomersSlice(0, ADMIN_PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">
          Quản lý khách hàng &amp; Hạng thành viên
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Theo dõi chi tiêu và nâng hạng VIP (Freeship + 5%) hoặc SVIP (Freeship + 15%).
        </p>
      </div>

      <CustomersManager
        initialCustomers={firstSlice.items}
        initialTotal={firstSlice.total}
      />
    </div>
  );
}
