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
      .select("id, email, username, full_name, role, membership_tier, created_at")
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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">
            Thông tin tài khoản
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Theo dõi hạng thành viên, lịch sử mua hàng và bảo mật tài khoản.
          </p>
        </div>
        {profile?.role === "admin" && (
          <Link
            href="/admin"
            className="btn-primary px-4 py-2 text-xs font-medium"
          >
            Mở Admin Dashboard →
          </Link>
        )}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left: profile, membership tier, order history */}
        <div className="space-y-6 lg:col-span-2">
          {/* Profile & Membership */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="border border-stone-200 bg-white p-5">
              <p className="text-xs uppercase tracking-wider text-stone-500">
                Hồ sơ
              </p>
              <p className="mt-2 text-lg font-semibold text-stone-900">
                {fullName}
              </p>
              {profile?.username && (
                <p className="mt-0.5 text-xs font-medium text-stone-500">
                  @{profile.username}
                </p>
              )}
              <p className="mt-0.5 text-sm text-stone-600">{user.email}</p>
              <p className="mt-3 text-xs text-stone-500">
                Tham gia:{" "}
                {new Date(
                  profile?.created_at ?? user.created_at
                ).toLocaleDateString("vi-VN")}
              </p>
            </div>

            <div className="border border-stone-200 bg-white p-5">
              <p className="text-xs uppercase tracking-wider text-stone-500">
                Hạng thành viên
              </p>
              <p className="mt-2 text-lg font-semibold text-[#722F37]">
                {tierInfo.label}
              </p>
              <p className="mt-1 text-sm text-stone-600">{tierInfo.summary}</p>
            </div>
          </section>

          {/* Membership perks table */}
          <section className="border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-stone-900">
              Quyền lợi hạng thành viên
            </h2>
            <div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
              {(["member", "vip", "svip"] as MembershipTier[]).map((key) => {
                const info = MEMBERSHIP_CONFIG[key];
                const isCurrent = tier === key;
                return (
                  <div
                    key={key}
                    className={`border p-3.5 ${
                      isCurrent
                        ? "border-[#722F37] bg-stone-50"
                        : "border-stone-200 bg-white"
                    }`}
                  >
                    <p className="font-semibold text-stone-900">
                      {info.label}
                      {isCurrent && (
                        <span className="ml-1.5 text-[#722F37]">(Hiện tại)</span>
                      )}
                    </p>
                    <p className="mt-1 leading-relaxed text-stone-600">
                      {info.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Order History */}
          <section className="border border-stone-200 bg-white">
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
              <h2 className="text-base font-semibold text-stone-900">
                Lịch sử mua hàng ({orders.length})
              </h2>
              <Link
                href="/menu"
                className="text-xs font-medium text-[#722F37] hover:underline"
              >
                Đặt thêm →
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">
                Bạn chưa có đơn hàng nào.
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {orders.map((order) => (
                  <div key={order.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-stone-900 tabular-nums">
                          {order.order_code}
                        </p>
                        <p className="mt-0.5 text-xs text-stone-500">
                          {new Date(order.created_at).toLocaleString("vi-VN")} ·{" "}
                          {PAYMENT_METHOD_LABELS[order.payment_method]}
                        </p>
                      </div>
                      <span className="border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-800">
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>

                    <ul className="mt-3 divide-y divide-stone-100 border-t border-stone-100 text-xs">
                      {(order.items ?? []).map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between gap-3 py-2"
                        >
                          <span className="text-stone-700">
                            {item.product_name} × {item.quantity}
                          </span>
                          <span className="tabular-nums text-stone-900">
                            {formatVnd(item.line_total)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-2 space-y-1 border-t border-stone-200 pt-2.5 text-xs">
                      {(order.discount_amount ?? 0) > 0 && (
                        <div className="flex justify-between text-[#722F37]">
                          <span>Ưu đãi thành viên</span>
                          <span className="tabular-nums">
                            −{formatVnd(order.discount_amount ?? 0)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-stone-600">
                        <span>Phí giao hàng</span>
                        <span className="tabular-nums">
                          {order.shipping_fee === 0
                            ? "Miễn phí"
                            : formatVnd(order.shipping_fee)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 text-sm font-semibold text-stone-900">
                        <span>Tổng thanh toán</span>
                        <span className="tabular-nums">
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

        {/* Right: password change & logout */}
        <aside>
          <AccountSecurityForm />
        </aside>
      </div>
    </div>
  );
}
