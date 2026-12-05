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
    <div className="space-y-10">
      <div className="border-b border-rule pb-6">
        <h1 className="text-4xl text-ink">Tổng quan hầm rượu</h1>
        <p className="mt-2 text-sm text-ink-2">
          Theo dõi doanh thu, đơn chờ duyệt, khách hàng thành viên và tồn kho kệ rượu.
        </p>
      </div>

      <div className="well grained grid gap-8 p-6 sm:grid-cols-2 lg:grid-cols-3 lg:p-8">
        <div>
          <p className="text-xs font-medium text-muted whitespace-nowrap">
            Tổng doanh thu đơn hoàn tất
          </p>
          <p className="price-figure mt-2 text-3xl">{formatVnd(totalRevenue)}</p>
        </div>

        <div>
          <p className="text-xs font-medium text-muted whitespace-nowrap">
            Đơn chờ duyệt trên tổng đơn
          </p>
          <p className="figure-display mt-2 text-3xl text-ink">
            {pendingOrders.length}{" "}
            <span className="font-body text-base font-normal text-muted">
              / {totalOrders}
            </span>
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-muted whitespace-nowrap">
            Chuyển khoản chờ đối soát
          </p>
          <p className="figure-display mt-2 text-3xl text-ink">
            {transferPending.length}
          </p>
        </div>

        <div className="border-t border-rule pt-6">
          <p className="text-xs font-medium text-muted whitespace-nowrap">
            Sắp hết hàng (tối đa {LOW_STOCK_THRESHOLD} chai)
          </p>
          <p className="figure-display mt-2 text-3xl text-ink">
            {lowStockProducts.length}
          </p>
        </div>

        <div className="border-t border-rule pt-6">
          <p className="text-xs font-medium text-muted whitespace-nowrap">
            Sản phẩm đã hết hàng
          </p>
          <p className="figure-display mt-2 text-3xl text-error">
            {outOfStockCount}
          </p>
        </div>

        <div className="border-t border-rule pt-6">
          <p className="text-xs font-medium text-muted whitespace-nowrap">
            Tài khoản đã đăng ký
          </p>
          <p className="figure-display mt-2 text-3xl text-ink">
            {customerCount}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="well p-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-4">
            <h2 className="text-2xl text-ink">Đơn chờ duyệt mới nhất</h2>
            <Link href="/admin/orders" className="cellar-link text-xs">
              Xem tất cả
            </Link>
          </div>

          {pendingOrders.length === 0 ? (
            <p className="mt-5 text-sm text-muted">
              Hiện không có đơn hàng nào đang chờ duyệt.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-rule text-sm">
              {pendingOrders.slice(0, 5).map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <p className="font-medium text-ink tabular-nums">
                      {order.order_code}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {order.customer_name}, {ORDER_STATUS_LABELS[order.status]}
                      {order.transfer_bill_url ? ", kèm biên lai" : ""}
                    </p>
                  </div>
                  <span className="price-figure text-lg">
                    {formatVnd(order.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="well p-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-4">
            <h2 className="text-2xl text-ink">Chai rượu sắp hết hàng</h2>
            <Link href="/admin/products" className="cellar-link text-xs">
              Quản lý kho
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="mt-5 text-sm text-muted">
              Tất cả sản phẩm đang bán đều còn đủ tồn kho.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-rule text-sm">
              {lowStockProducts.slice(0, 6).map((prod) => (
                <li
                  key={prod.id}
                  className="flex items-center justify-between gap-3 py-3.5"
                >
                  <span className="text-ink-2">{prod.name}</span>
                  <span
                    className={`rounded-pill px-2.5 py-0.5 text-xs font-medium tabular-nums ${
                      prod.stock === 0
                        ? "bg-error-surface text-error"
                        : "bg-paper-3 text-ink"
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
