import { CustomersManager } from "@/components/admin/CustomersManager";
import { ADMIN_PAGE_SIZE, getAdminCustomersSlice } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return (
      <div className="well p-6 text-sm text-ink-2">
        Thiếu <code>SUPABASE_SERVICE_ROLE_KEY</code> để tải danh sách khách hàng.
      </div>
    );
  }

  const firstSlice = await getAdminCustomersSlice(0, ADMIN_PAGE_SIZE);

  return (
    <div className="space-y-8">
      <div className="border-b border-rule pb-6">
        <h1 className="text-4xl text-ink">Khách hàng và hạng thành viên</h1>
        <p className="mt-2 text-sm text-ink-2">
          Theo dõi chi tiêu và nâng hạng VIP (miễn phí giao hàng, giảm 5%) hoặc SVIP (miễn phí giao hàng, giảm 15%).
        </p>
      </div>

      <CustomersManager
        initialCustomers={firstSlice.items}
        initialTotal={firstSlice.total}
      />
    </div>
  );
}
