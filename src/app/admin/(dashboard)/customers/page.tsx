import {
  CustomersManager,
  type CustomerRow,
} from "@/components/admin/CustomersManager";
import { createServiceSupabase } from "@/lib/supabase/server";
import type { Order, Profile } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return (
      <div className="border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        Thiếu <code>SUPABASE_SERVICE_ROLE_KEY</code> để tải danh sách khách hàng.
      </div>
    );
  }

  const service = createServiceSupabase();
  const [{ data: profilesData }, { data: ordersData }] = await Promise.all([
    service
      .from("profiles")
      .select("id, email, username, full_name, role, membership_tier, created_at")
      .order("created_at", { ascending: false }),
    service
      .from("orders")
      .select("user_id, total, status")
      .eq("status", "completed"),
  ]);

  const statsMap = new Map<string, { count: number; spent: number }>();
  for (const o of (ordersData ?? []) as Array<
    Pick<Order, "user_id" | "total" | "status">
  >) {
    if (!o.user_id) continue;
    const prev = statsMap.get(o.user_id) ?? { count: 0, spent: 0 };
    prev.count += 1;
    prev.spent += o.total;
    statsMap.set(o.user_id, prev);
  }

  const customers: CustomerRow[] = ((profilesData ?? []) as Profile[]).map(
    (p) => {
      const stats = statsMap.get(p.id) ?? { count: 0, spent: 0 };
      return {
        ...p,
        orderCount: stats.count,
        totalSpent: stats.spent,
      };
    }
  );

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

      <CustomersManager initialCustomers={customers} />
    </div>
  );
}
