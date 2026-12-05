import { NextResponse, type NextRequest } from "next/server";
import { getProducts } from "@/lib/data";
import { parsePaginationParams } from "@/lib/domain";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const { offset, limit } = parsePaginationParams(
    searchParams.get("offset"),
    searchParams.get("limit"),
    12,
    50
  );

  const all = await getProducts();
  const items = all.slice(offset, offset + limit);
  return NextResponse.json({ items, total: all.length });
}
