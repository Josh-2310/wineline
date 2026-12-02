import { NextResponse } from "next/server";
import {
  generateOrderCode,
  normalizePhone,
  validateCheckoutFields,
  type CheckoutInput,
  type MembershipTier,
} from "@/lib/domain";
import {
  createServerSupabase,
  createServiceSupabase,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  let payload: Partial<CheckoutInput>;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu yêu cầu không hợp lệ." },
      { status: 400 }
    );
  }

  const fieldErrors = validateCheckoutFields(payload);
  const firstError = Object.values(fieldErrors).find(Boolean);
  if (firstError) {
    return NextResponse.json(
      { error: firstError, fieldErrors },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình kết nối Supabase (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).",
      },
      { status: 503 }
    );
  }

  // Lấy user & hạng thành viên từ session phía server (không tin giá trị từ client)
  let userId: string | null = null;
  let membershipTier: MembershipTier = "member";
  try {
    const authClient = await createServerSupabase();
    const {
      data: { user },
    } = await authClient.auth.getUser();
    if (user) {
      userId = user.id;
      const { data: profile } = await authClient
        .from("profiles")
        .select("membership_tier")
        .eq("id", user.id)
        .single();
      if (profile?.membership_tier === "vip" || profile?.membership_tier === "svip") {
        membershipTier = profile.membership_tier;
      }
    }
  } catch {
    // Guest checkout
  }

  const supabase = createServiceSupabase();
  const orderCode = generateOrderCode();

  const { data, error } = await supabase.rpc("place_order", {
    p_order_code: orderCode,
    p_customer_name: payload.customer_name!.trim(),
    p_customer_phone: normalizePhone(payload.customer_phone!.trim()),
    p_shipping_address: payload.shipping_address!.trim(),
    p_note: (payload.note ?? "").trim(),
    p_payment_method: payload.payment_method!,
    p_items: payload.items!,
    p_user_id: userId,
    p_membership_tier: membershipTier,
    p_transfer_bill_url:
      payload.payment_method === "bank_transfer"
        ? (payload.transfer_bill_url ?? null)
        : null,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message || "Không thể tạo đơn hàng." },
      { status: 400 }
    );
  }

  const created = Array.isArray(data) ? data[0] : data;
  return NextResponse.json(
    {
      order_id: created.order_id,
      order_code: created.order_code,
      subtotal: created.subtotal,
      discount_amount: created.discount_amount ?? 0,
      shipping_fee: created.shipping_fee,
      total: created.total,
    },
    { status: 201 }
  );
}
