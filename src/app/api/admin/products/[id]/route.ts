import { NextResponse } from "next/server";
import { slugify, validateHttpUrl } from "@/lib/domain";
import { createServerSupabase, getAdminUser } from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 401 });
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};

  if (body.name !== undefined) updates.name = String(body.name).trim();
  if (body.slug !== undefined) updates.slug = slugify(String(body.slug));
  if (body.category_id !== undefined) updates.category_id = String(body.category_id);
  if (body.origin !== undefined) updates.origin = String(body.origin).trim();
  if (body.volume_ml !== undefined) {
    const v = Number(body.volume_ml);
    if (!Number.isFinite(v) || v <= 0) {
      return NextResponse.json({ error: "Dung tích phải lớn hơn 0." }, { status: 400 });
    }
    updates.volume_ml = v;
  }
  if (body.abv !== undefined) {
    const v = Number(body.abv);
    if (!Number.isFinite(v) || v < 0 || v > 100) {
      return NextResponse.json({ error: "Nồng độ cồn không hợp lệ." }, { status: 400 });
    }
    updates.abv = v;
  }
  if (body.price !== undefined) {
    const v = Number(body.price);
    if (!Number.isInteger(v) || v < 0) {
      return NextResponse.json({ error: "Giá bán không hợp lệ." }, { status: 400 });
    }
    updates.price = v;
  }
  if (body.stock !== undefined) {
    const v = Number(body.stock);
    if (!Number.isInteger(v) || v < 0) {
      return NextResponse.json({ error: "Tồn kho không hợp lệ." }, { status: 400 });
    }
    updates.stock = v;
  }
  if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);
  if (body.image_url !== undefined) {
    const val = String(body.image_url ?? "").trim();
    const urlErr = validateHttpUrl(val);
    if (urlErr) {
      return NextResponse.json({ error: urlErr }, { status: 400 });
    }
    updates.image_url = val || null;
  }
  if (body.tasting_notes !== undefined) {
    updates.tasting_notes = String(body.tasting_notes).trim();
  }
  if (body.food_pairing !== undefined) {
    updates.food_pairing = String(body.food_pairing).trim();
  }
  if (body.storage_guide !== undefined) {
    updates.storage_guide = String(body.storage_guide).trim();
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", id)
    .select("*, category:categories(id, name, slug)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ product: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
