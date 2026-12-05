import { NextResponse, type NextRequest } from "next/server";
import {
  isValidUuid,
  parsePaginationParams,
  slugify,
  validateProductFields,
} from "@/lib/domain";
import { ADMIN_PAGE_SIZE, getAdminProductsSlice } from "@/lib/admin-data";
import { createServerSupabase, getAdminUser } from "@/lib/supabase/server";
import { revalidateCatalog } from "@/lib/data";

export async function GET(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }
  const { searchParams } = request.nextUrl;
  const { offset, limit } = parsePaginationParams(
    searchParams.get("offset"),
    searchParams.get("limit"),
    ADMIN_PAGE_SIZE,
    50
  );
  const result = await getAdminProductsSlice(offset, limit);
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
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
    tasting_notes: String(body.tasting_notes ?? "").trim(),
    food_pairing: String(body.food_pairing ?? "").trim(),
    storage_guide: String(body.storage_guide ?? "").trim(),
  };

  if (parsed.category_id && !isValidUuid(parsed.category_id)) {
    return NextResponse.json(
      {
        error: "Mã phân loại không hợp lệ.",
        fieldErrors: { category_id: "Mã phân loại không hợp lệ." },
      },
      { status: 400 }
    );
  }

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
    })
    .select("*, category:categories(id, name, slug)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalog();
  return NextResponse.json({ product: data }, { status: 201 });
}
