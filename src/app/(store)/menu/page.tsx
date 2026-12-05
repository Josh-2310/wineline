import { MenuCatalog } from "@/components/MenuCatalog";
import { getCategories, getProducts } from "@/lib/data";

const MENU_PAGE_SIZE = 12;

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
    page?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const initialCategories = toArray(params.category);
  const initialOrigins = toArray(params.origin);
  const initialQuery = Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "";
  const initialMinPrice = toNumber(params.minPrice);
  const initialMaxPrice = toNumber(params.maxPrice);
  const rawPage = toNumber(params.page);

  const highestPrice = allProducts.reduce((max, p) => Math.max(max, p.price), 0);
  const maxCatalogPrice = Math.max(2_000_000, Math.ceil(highestPrice / 100_000) * 100_000);
  const origins = Array.from(new Set(allProducts.map((p) => p.origin))).sort();
  const categoryCounts: Record<string, number> = {};
  for (const p of allProducts) {
    if (p.category?.slug) {
      categoryCounts[p.category.slug] = (categoryCounts[p.category.slug] ?? 0) + 1;
    }
  }

  const keyword = initialQuery.trim().toLowerCase();
  const effectiveMin = initialMinPrice ?? 0;
  const effectiveMax = initialMaxPrice ?? maxCatalogPrice;
  const hasInitialFilter =
    keyword.length > 0 ||
    initialCategories.length > 0 ||
    initialOrigins.length > 0 ||
    effectiveMin > 0 ||
    effectiveMax < maxCatalogPrice;

  const filtered = hasInitialFilter
    ? allProducts.filter((p) => {
        if (
          initialCategories.length > 0 &&
          (!p.category || !initialCategories.includes(p.category.slug))
        ) {
          return false;
        }
        if (initialOrigins.length > 0 && !initialOrigins.includes(p.origin)) {
          return false;
        }
        if (p.price < effectiveMin || p.price > effectiveMax) return false;
        if (keyword && !p.name.toLowerCase().includes(keyword)) return false;
        return true;
      })
    : allProducts;

  const totalPages = Math.max(1, Math.ceil(filtered.length / MENU_PAGE_SIZE));
  const initialPage =
    rawPage && Number.isInteger(rawPage) && rawPage >= 1
      ? Math.min(rawPage, totalPages)
      : 1;
  const pageStart = (initialPage - 1) * MENU_PAGE_SIZE;
  const initialPageItems = filtered.slice(pageStart, pageStart + MENU_PAGE_SIZE);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-stone-200 pb-5">
        <h1 className="text-2xl font-semibold text-stone-900">Menu rượu</h1>
        <p className="mt-1 text-sm text-stone-600">
          Chọn một hoặc nhiều loại rượu, kéo khoảng giá mong muốn hoặc tìm nhanh theo tên.
        </p>
      </div>

      <MenuCatalog
        initialPageItems={initialPageItems}
        initialFilteredTotal={filtered.length}
        totalCatalogCount={allProducts.length}
        hasServerFilter={hasInitialFilter}
        initialPage={initialPage}
        categories={categories}
        categoryCounts={categoryCounts}
        origins={origins}
        maxCatalogPrice={maxCatalogPrice}
        initialCategories={initialCategories}
        initialOrigins={initialOrigins}
        initialQuery={initialQuery}
        initialMinPrice={initialMinPrice}
        initialMaxPrice={initialMaxPrice}
      />
    </div>
  );
}
