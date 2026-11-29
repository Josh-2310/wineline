import { NextResponse } from "next/server";
import { canTransitionOrderStatus, type OrderStatus } from "@/lib/domain";
import { createServerSupabase, getAdminUser } from "@/lib/supabase/server";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "completed",
  "cancelled",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 401 });
  }

  const { id } = await context.params;
  let body: { status?: OrderStatus };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  if (!body.status || !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Trạng thái không hợp lệ." }, { status: 400 });
  }

  const supabase = await createServerSupabase();
  const { data: currentOrder, error: fetchError } = await supabase
    .from("orders")
    .select("id, status, items:order_items(product_id, quantity)")
    .eq("id", id)
    .single();

  if (fetchError || !currentOrder) {
    return NextResponse.json({ error: "Không tìm thấy đơn hàng." }, { status: 404 });
  }

  const fromStatus = currentOrder.status as OrderStatus;
  if (!canTransitionOrderStatus(fromStatus, body.status)) {
    return NextResponse.json(
      { error: "Không thể chuyển trạng thái đơn hàng theo hướng này." },
      { status: 400 }
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("orders")
    .update({ status: body.status })
    .eq("id", id)
    .select()
    .single();

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 400 });
  }

  // Hoàn lại tồn kho nếu đơn chuyển sang trạng thái Hủy
  if (fromStatus !== "cancelled" && body.status === "cancelled") {
    const orderItems = (currentOrder.items ?? []) as Array<{
      product_id: string | null;
      quantity: number;
    }>;
    for (const item of orderItems) {
      if (!item.product_id) continue;
      const { data: prod } = await supabase
        .from("products")
        .select("stock")
        .eq("id", item.product_id)
        .single();
      if (prod) {
        await supabase
          .from("products")
          .update({ stock: prod.stock + item.quantity })
          .eq("id", item.product_id);
      }
    }
  }

  return NextResponse.json({ order: updated });
}
