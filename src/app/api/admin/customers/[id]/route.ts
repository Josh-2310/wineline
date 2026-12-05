import { NextResponse } from "next/server";
import { isValidUuid, type MembershipTier } from "@/lib/domain";
import { createServiceSupabase, getAdminUser } from "@/lib/supabase/server";

const VALID_TIERS: MembershipTier[] = ["member", "vip", "svip"];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Mã tài khoản không hợp lệ." }, { status: 400 });
  }

  let body: { membership_tier?: MembershipTier };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  if (!body.membership_tier || !VALID_TIERS.includes(body.membership_tier)) {
    return NextResponse.json(
      { error: "Hạng thành viên không hợp lệ." },
      { status: 400 }
    );
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Thiếu SUPABASE_SERVICE_ROLE_KEY trên server." },
      { status: 503 }
    );
  }

  const service = createServiceSupabase();
  const { data, error } = await service
    .from("profiles")
    .update({ membership_tier: body.membership_tier })
    .eq("id", id)
    .select("id, email, username, full_name, role, membership_tier, created_at")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Không tìm thấy tài khoản." },
      { status: 400 }
    );
  }

  return NextResponse.json({ customer: data });
}
