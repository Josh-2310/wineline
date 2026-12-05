import Link from "next/link";
import {
  formatVnd,
  LOW_STOCK_THRESHOLD,
  ORDER_STATUS_LABELS,
} from "@/lib/domain";
import {
  createServerSupabase,
  createServiceSupabase,
} from "@/lib/supabase/server";
import type { Order, Product } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = await createServerSupabase();

  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createServiceSupabase()
    : null;

  const [{ data: ordersData }, { data: productsData }, customerCountRes] =
    await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_code, customer_name, total, status, payment_method, transfer_bill_url, created_at"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("products")
        .select("id, name, stock, is_active, price")
        .order("stock", { ascending: true }),
      service
        ? service.from("profiles").select("id", { count: "exact", head: true })
        : Promise.resolve({ count: 0 }),
    ]);

  const customerCount = customerCountRes.count ?? 0;

  const orders = (ordersData ?? []) as Array<
    Pick<
      Order,
      | "id"
      | "order_code"
      | "customer_name"
      | "total"
      | "status"
      | "payment_method"
      | "transfer_bill_url"
      | "created_at"
    >
  >;
  const products = (productsData ?? []) as Array<
    Pick<Product, "id" | "name" | "stock" | "is_active" | "price">
  >;

  const totalRevenue = orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const transferPending = pendingOrders.filter(
    (o) => o.payment_method === "bank_transfer"
  );
  const lowStockProducts = products.filter(
    (p) => p.is_active && p.stock <= LOW_STOCK_THRESHOLD
  );
  const outOfStockCount = products.filter(
    (p) => p.is_active && p.stock === 0
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">Tổng quan</h1>
        <p className="mt-1 text-sm text-stone-600">
          Theo dõi nhanh doanh thu, đơn cần duyệt, khách hàng và tồn kho sản phẩm.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="border border-stone-200 bg-white p-5">
          <p className="text-xs text-stone-500">Tổng doanh thu (đơn hoàn tất)</p>
          <p className="mt-2 text-2xl font-semibold text-stone-900 tabular-nums">
            {formatVnd(totalRevenue)}
          </p>
        </div>

        <div className="border border-stone-200 bg-white p-5">
          <p className="text-xs text-stone-500">Đơn chờ duyệt / Tổng đơn</p>
          <p className="mt-2 text-2xl font-semibold text-[#722F37] tabular-nums">
            {pendingOrders.length}{" "}
            <span className="text-base font-normal text-stone-400">
              / {totalOrders}
            </span>
          </p>
        </div>

        <div className="border border-stone-200 bg-white p-5">
          <p className="text-xs text-stone-500">
            Đơn chuyển khoản chờ đối soát
          </p>
          <p className="mt-2 text-2xl font-semibold text-stone-900 tabular-nums">
            {transferPending.length}
          </p>
        </div>

        <div className="border border-stone-200 bg-white p-5">
          <p className="text-xs text-stone-500">
            Sắp hết hàng (≤ {LOW_STOCK_THRESHOLD} chai)
          </p>
          <p className="mt-2 text-2xl font-semibold text-stone-900 tabular-nums">
            {lowStockProducts.length}
          </p>
        </div>

        <div className="border border-stone-200 bg-white p-5">
          <p className="text-xs text-stone-500">Sản phẩm đã hết hàng</p>
          <p className="mt-2 text-2xl font-semibold text-red-700 tabular-nums">
            {outOfStockCount}
          </p>
        </div>

        <div className="border border-stone-200 bg-white p-5">
          <p className="text-xs text-stone-500">Tổng tài khoản đã đăng ký</p>
          <p className="mt-2 text-2xl font-semibold text-stone-900 tabular-nums">
            {customerCount}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-stone-900">
              Đơn chờ duyệt mới nhất
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-[#722F37] hover:underline"
            >
              Xem tất cả →
            </Link>
          </div>

          {pendingOrders.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              Không có đơn hàng nào đang chờ duyệt.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100 text-sm">
              {pendingOrders.slice(0, 5).map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div>
                    <p className="font-medium text-stone-900 tabular-nums">
                      {order.order_code}
                    </p>
                    <p className="text-xs text-stone-500">
                      {order.customer_name} · {ORDER_STATUS_LABELS[order.status]}
                      {order.transfer_bill_url ? " · Có bill" : ""}
                    </p>
                  </div>
                  <span className="font-medium text-stone-900 tabular-nums">
                    {formatVnd(order.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-stone-900">
              Sản phẩm sắp hết hàng
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-[#722F37] hover:underline"
            >
              Quản lý kho →
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">
              Tất cả sản phẩm đang bán đều có đủ tồn kho.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100 text-sm">
              {lowStockProducts.slice(0, 6).map((prod) => (
                <li
                  key={prod.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <span className="text-stone-800">{prod.name}</span>
                  <span
                    className={`text-xs font-medium tabular-nums ${
                      prod.stock === 0 ? "text-red-700" : "text-amber-800"
                    }`}
                  >
                    Còn {prod.stock} chai
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
