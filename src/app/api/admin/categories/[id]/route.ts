import { NextResponse } from "next/server";
import {
  isValidUuid,
  slugify,
  validateCategoryFields,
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
    return NextResponse.json({ error: "Mã danh mục không hợp lệ." }, { status: 400 });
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

  const slug = slugify(name);
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("categories")
    .update({ name, slug, description, sort_order: sortOrder })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalog();
  return NextResponse.json({ category: data });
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
    return NextResponse.json({ error: "Mã danh mục không hợp lệ." }, { status: 400 });
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    const msg =
      error.code === "23503"
        ? "Không thể xóa danh mục này vì vẫn còn sản phẩm thuộc danh mục."
        : error.message;
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  revalidateCatalog();
  return NextResponse.json({ deleted: true });
}
