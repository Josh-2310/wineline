import { NextResponse } from "next/server";
import { slugify, validateCategoryFields } from "@/lib/domain";
import { createServerSupabase, getAdminUser } from "@/lib/supabase/server";
import { revalidateCatalog } from "@/lib/data";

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

  const name = String(body.name ?? "").trim();
  const description = String(body.description ?? "").trim();
  const sortOrder = body.sort_order !== undefined ? Number(body.sort_order) : 0;

  const fieldErrors = validateCategoryFields({
    name,
    description,
    sort_order: sortOrder,
  });
  const firstErr = Object.values(fieldErrors).find(Boolean);
  if (firstErr) {
    return NextResponse.json({ error: firstErr, fieldErrors }, { status: 400 });
  }

  const slug = slugify(name) || `danh-muc-${Date.now()}`;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("categories")
    .insert({ name, slug, description, sort_order: sortOrder })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalog();
  return NextResponse.json({ category: data }, { status: 201 });
}
