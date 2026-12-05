import { NextResponse } from "next/server";
import {
  INPUT_LIMITS,
  isValidUuid,
  slugify,
  validateHttpUrl,
} from "@/lib/domain";
import { createServerSupabase, getAdminUser } from "@/lib/supabase/server";
import { revalidateCatalog } from "@/lib/data";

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
    return NextResponse.json({ error: "Mã sản phẩm không hợp lệ." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};

  if (body.name !== undefined) {
    const val = String(body.name).trim();
    if (
      val.length < INPUT_LIMITS.productNameMin ||
      val.length > INPUT_LIMITS.productNameMax
    ) {
      return NextResponse.json(
        {
          error: `Tên sản phẩm phải từ ${INPUT_LIMITS.productNameMin} đến ${INPUT_LIMITS.productNameMax} ký tự.`,
        },
        { status: 400 }
      );
    }
    updates.name = val;
  }

  if (body.slug !== undefined) {
    const s = slugify(String(body.slug));
    if (!s || s.length > 120) {
      return NextResponse.json({ error: "Slug sản phẩm không hợp lệ." }, { status: 400 });
    }
    updates.slug = s;
  }

  if (body.category_id !== undefined) {
    const catId = String(body.category_id).trim();
    if (!isValidUuid(catId)) {
      return NextResponse.json({ error: "Phân loại không hợp lệ." }, { status: 400 });
    }
    updates.category_id = catId;
  }

  if (body.origin !== undefined) {
    const val = String(body.origin).trim();
    if (val.length < INPUT_LIMITS.originMin || val.length > INPUT_LIMITS.originMax) {
      return NextResponse.json(
        {
          error: `Xuất xứ phải từ ${INPUT_LIMITS.originMin} đến ${INPUT_LIMITS.originMax} ký tự.`,
        },
        { status: 400 }
      );
    }
    updates.origin = val;
  }

  if (body.volume_ml !== undefined) {
    const v = Number(body.volume_ml);
    if (!Number.isInteger(v) || v < 50 || v > 10000) {
      return NextResponse.json(
        { error: "Dung tích phải là số nguyên từ 50 đến 10.000 ml." },
        { status: 400 }
      );
    }
    updates.volume_ml = v;
  }

  if (body.abv !== undefined) {
    const v = Number(body.abv);
    if (!Number.isFinite(v) || v < 0 || v > 95) {
      return NextResponse.json(
        { error: "Nồng độ cồn phải nằm trong khoảng 0 – 95%." },
        { status: 400 }
      );
    }
    updates.abv = v;
  }

  if (body.price !== undefined) {
    const v = Number(body.price);
    if (!Number.isInteger(v) || v < 1000 || v > 500_000_000) {
      return NextResponse.json(
        { error: "Giá bán phải là số nguyên từ 1.000 đến 500.000.000 ₫." },
        { status: 400 }
      );
    }
    updates.price = v;
  }

  if (body.stock !== undefined) {
    const v = Number(body.stock);
    if (!Number.isInteger(v) || v < 0 || v > 100_000) {
      return NextResponse.json(
        { error: "Tồn kho phải là số nguyên từ 0 đến 100.000." },
        { status: 400 }
      );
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
    const val = String(body.tasting_notes).trim();
    if (val.length > INPUT_LIMITS.tastingNotesMax) {
      return NextResponse.json(
        { error: `Mô tả hương vị tối đa ${INPUT_LIMITS.tastingNotesMax} ký tự.` },
        { status: 400 }
      );
    }
    updates.tasting_notes = val;
  }

  if (body.food_pairing !== undefined) {
    const val = String(body.food_pairing).trim();
    if (val.length > INPUT_LIMITS.foodPairingMax) {
      return NextResponse.json(
        { error: `Kết hợp món ăn tối đa ${INPUT_LIMITS.foodPairingMax} ký tự.` },
        { status: 400 }
      );
    }
    updates.food_pairing = val;
  }

  if (body.storage_guide !== undefined) {
    const val = String(body.storage_guide).trim();
    if (val.length > INPUT_LIMITS.storageGuideMax) {
      return NextResponse.json(
        { error: `Hướng dẫn bảo quản tối đa ${INPUT_LIMITS.storageGuideMax} ký tự.` },
        { status: 400 }
      );
    }
    updates.storage_guide = val;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Không có trường nào để cập nhật." }, { status: 400 });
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

  revalidateCatalog();
  return NextResponse.json({ product: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Mã sản phẩm không hợp lệ." }, { status: 400 });
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalog();
  return NextResponse.json({ deleted: true });
}
