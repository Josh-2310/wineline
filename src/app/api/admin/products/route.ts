import { NextResponse } from "next/server";
import { slugify, validateProductFields } from "@/lib/domain";
import { createServerSupabase, getAdminUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = {
    name: String(body.name ?? "").trim(),
    category_id: String(body.category_id ?? "").trim(),
    origin: String(body.origin ?? "").trim(),
    volume_ml: Number(body.volume_ml),
    abv: Number(body.abv),
    price: Number(body.price),
    stock: Number(body.stock ?? 0),
    image_url: body.image_url ? String(body.image_url).trim() : null,
  };

  const fieldErrors = validateProductFields(parsed);
  const firstErr = Object.values(fieldErrors).find(Boolean);
  if (firstErr) {
    return NextResponse.json({ error: firstErr, fieldErrors }, { status: 400 });
  }

  const rawSlug = String(body.slug ?? "").trim();
  const slug = slugify(rawSlug || parsed.name) || `san-pham-${Date.now()}`;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("products")
    .insert({
      ...parsed,
      slug,
      is_active: body.is_active !== false,
      tasting_notes: String(body.tasting_notes ?? "").trim(),
      food_pairing: String(body.food_pairing ?? "").trim(),
      storage_guide: String(body.storage_guide ?? "").trim(),
    })
    .select("*, category:categories(id, name, slug)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ product: data }, { status: 201 });
}
