import { MenuCatalog } from "@/components/MenuCatalog";
import { getCategories, getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

function toArray(val?: string | string[]): string[] {
  if (!val) return [];
  return Array.isArray(val) ? val.filter(Boolean) : [val];
}

function toNumber(val?: string | string[]): number | undefined {
  const raw = Array.isArray(val) ? val[0] : val;
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string | string[];
    origin?: string | string[];
    minPrice?: string | string[];
    maxPrice?: string | string[];
    q?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const initialQuery = Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-stone-200 pb-5">
        <h1 className="text-2xl font-semibold text-stone-900">Menu rượu</h1>
        <p className="mt-1 text-sm text-stone-600">
          Chọn một hoặc nhiều loại rượu, kéo khoảng giá mong muốn hoặc tìm nhanh theo tên.
        </p>
      </div>

      <MenuCatalog
        products={products}
        categories={categories}
        initialCategories={toArray(params.category)}
        initialOrigins={toArray(params.origin)}
        initialQuery={initialQuery}
        initialMinPrice={toNumber(params.minPrice)}
        initialMaxPrice={toNumber(params.maxPrice)}
      />
    </div>
  );
}
