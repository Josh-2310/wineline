import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_PAGE_SIZE, getAdminCustomersSlice } from "@/lib/admin-data";
import { parsePaginationParams } from "@/lib/domain";
import { getAdminUser } from "@/lib/supabase/server";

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
  const result = await getAdminCustomersSlice(offset, limit);
  return NextResponse.json(result);
}
