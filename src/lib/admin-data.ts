import {
  createServerSupabase,
  createServiceSupabase,
} from "@/lib/supabase/server";
import type { Order, OrderStatus, Product, Profile } from "@/types";

export const ADMIN_PAGE_SIZE = 10;

export interface CustomerWithStats extends Profile {
  orderCount: number;
  totalSpent: number;
}

export async function getAdminProductsSlice(
  offset: number,
  limit = ADMIN_PAGE_SIZE
): Promise<{ items: Product[]; total: number }> {
  const supabase = await createServerSupabase();
  const { data, count } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  const items = ((data ?? []) as Product[]).map((p) => ({
    ...p,
    abv: Number(p.abv),
  }));
  return { items, total: count ?? items.length };
}

export async function getAdminOrdersSlice(
  offset: number,
  limit = ADMIN_PAGE_SIZE
): Promise<{ items: Order[]; total: number }> {
  const supabase = await createServerSupabase();
  const { data, count } = await supabase
    .from("orders")
    .select("*, items:order_items(*)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  const rawOrders = (data ?? []) as Order[];
  const billPaths = Array.from(
    new Set(
      rawOrders
        .map((o) => o.transfer_bill_url)
        .filter((p): p is string => Boolean(p))
    )
  );

  let items = rawOrders;
  if (billPaths.length > 0 && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const service = createServiceSupabase();
    const { data: signedList } = await service.storage
      .from("transfer-bills")
      .createSignedUrls(billPaths, 3600);

    const signedMap = new Map<string, string>();
    for (const s of signedList ?? []) {
      if (s.path && s.signedUrl) signedMap.set(s.path, s.signedUrl);
    }

    items = rawOrders.map((order) => ({
      ...order,
      transfer_bill_signed_url: order.transfer_bill_url
        ? signedMap.get(order.transfer_bill_url) ?? null
        : null,
    }));
  }

  return { items, total: count ?? items.length };
}

export async function getAdminOrderStatusCounts(): Promise<
  Record<OrderStatus, number>
> {
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("orders").select("status");
  const counts: Record<OrderStatus, number> = {
    pending: 0,
    confirmed: 0,
    processing: 0,
    completed: 0,
    cancelled: 0,
  };
  for (const row of (data ?? []) as Array<{ status: OrderStatus }>) {
    if (row.status in counts) counts[row.status] += 1;
  }
  return counts;
}

export async function getAdminCustomersSlice(
  offset: number,
  limit = ADMIN_PAGE_SIZE
): Promise<{ items: CustomerWithStats[]; total: number }> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { items: [], total: 0 };
  }

  const service = createServiceSupabase();
  const { data: profilesData, count } = await service
    .from("profiles")
    .select(
      "id, email, username, full_name, role, membership_tier, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  const profiles = (profilesData ?? []) as Profile[];
  const userIds = profiles.map((p) => p.id);

  const statsMap = new Map<string, { count: number; spent: number }>();
  if (userIds.length > 0) {
    const { data: ordersData } = await service
      .from("orders")
      .select("user_id, total")
      .eq("status", "completed")
      .in("user_id", userIds);

    for (const o of (ordersData ?? []) as Array<{
      user_id: string | null;
      total: number;
    }>) {
      if (!o.user_id) continue;
      const prev = statsMap.get(o.user_id) ?? { count: 0, spent: 0 };
      prev.count += 1;
      prev.spent += o.total;
      statsMap.set(o.user_id, prev);
    }
  }

  const items: CustomerWithStats[] = profiles.map((p) => {
    const stats = statsMap.get(p.id) ?? { count: 0, spent: 0 };
    return {
      ...p,
      orderCount: stats.count,
      totalSpent: stats.spent,
    };
  });

  return { items, total: count ?? items.length };
}
