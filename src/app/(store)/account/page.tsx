import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountSecurityForm } from "@/components/AccountSecurityForm";
import {
  formatVnd,
  MEMBERSHIP_CONFIG,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  type MembershipTier,
} from "@/lib/domain";
import {
  createServerSupabase,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { Order } from "@/types";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: profile }, { data: ordersData }] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, email, username, full_name, role, membership_tier, created_at"
      )
      .eq("id", user.id)
      .single(),
    supabase
      .from("orders")
      .select("*, items:order_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const rawTier = profile?.membership_tier;
  const tier: MembershipTier =
    rawTier === "vip" || rawTier === "svip" ? rawTier : "member";
  const tierInfo = MEMBERSHIP_CONFIG[tier];
  const fullName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Khách hàng";
  const orders = (ordersData ?? []) as Order[];

  return (
    <div className="container py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-8">
        <div>
          <h1 className="text-ink">Tài khoản của bạn</h1>
          <p className="lead mt-3 text-ink-2">
            Hạng thành viên, lịch sử đơn rượu và bảo mật đăng nhập.
          </p>
        </div>
        {profile?.role === "admin" && (
          <Link href="/admin" className="btn-secondary btn-compact">
            Mở trang quản trị
          </Link>
        )}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="well p-6">
              <h2 className="text-xl text-ink">{fullName}</h2>
              {profile?.username && (
                <p className="mt-1 text-sm text-muted">@{profile.username}</p>
              )}
              <p className="mt-1 text-sm text-ink-2">{user.email}</p>
              <p className="mt-4 text-xs text-muted tabular-nums">
                Tham gia ngày{" "}
                {new Date(
                  profile?.created_at ?? user.created_at
                ).toLocaleDateString("vi-VN")}
              </p>
            </div>

            <div className="well grained p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl text-ink">{tierInfo.label}</h2>
                <span className="rounded-pill bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
                  Hạng hiện tại
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                {tierInfo.summary}
              </p>
            </div>
          </section>

          <section className="well p-6">
            <h2 className="text-2xl text-ink">Quyền lợi thành viên</h2>
            <div className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
              {(["member", "vip", "svip"] as MembershipTier[]).map((key) => {
                const info = MEMBERSHIP_CONFIG[key];
                const isCurrent = tier === key;
                return (
                  <div
                    key={key}
                    className={`rounded-card p-5 ${
                      isCurrent ? "bg-paper-3" : "bg-paper"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg text-ink">{info.label}</h3>
                      {isCurrent && (
                        <span className="rounded-pill bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
                          Hiện tại
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-2">
                      {info.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="well p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-rule pb-4">
              <h2 className="text-2xl text-ink">
                Lịch sử mua hàng ({orders.length})
              </h2>
              <Link href="/menu" className="cellar-link text-sm">
                Chọn thêm rượu
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted">
                Bạn chưa có đơn hàng nào.
              </div>
            ) : (
              <div className="divide-y divide-rule">
                {orders.map((order) => (
                  <div key={order.id} className="py-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-ink tabular-nums">
                          {order.order_code}
                        </p>
                        <p className="mt-1 text-xs text-muted tabular-nums">
                          {new Date(order.created_at).toLocaleString("vi-VN")},{" "}
                          {PAYMENT_METHOD_LABELS[order.payment_method]}
                        </p>
                      </div>
                      <span className="rounded-pill bg-paper-3 px-3 py-1 text-xs font-medium text-ink">
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>

                    <ul className="mt-4 divide-y divide-rule border-t border-rule text-sm">
                      {(order.items ?? []).map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between gap-3 py-2.5"
                        >
                          <span className="text-ink-2">
                            {item.product_name} × {item.quantity}
                          </span>
                          <span className="tabular-nums text-ink">
                            {formatVnd(item.line_total)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 space-y-1.5 border-t border-rule pt-3 text-sm">
                      {(order.discount_amount ?? 0) > 0 && (
                        <div className="flex justify-between text-ink-2">
                          <span>Ưu đãi thành viên</span>
                          <span className="price-figure text-base">
                            −{formatVnd(order.discount_amount ?? 0)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-ink-2">
                        <span>Phí giao hàng</span>
                        <span className="tabular-nums text-ink">
                          {order.shipping_fee === 0
                            ? "Miễn phí"
                            : formatVnd(order.shipping_fee)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between pt-1">
                        <span className="font-medium text-ink">
                          Tổng thanh toán
                        </span>
                        <span className="price-figure text-xl">
                          {formatVnd(order.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4">
          <AccountSecurityForm />
        </aside>
      </div>
    </div>
  );
}
