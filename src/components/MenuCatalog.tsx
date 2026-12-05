"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pagination } from "./Pagination";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "./Skeletons";
import { useProgressiveList } from "./useProgressiveList";
import { formatVnd, INPUT_LIMITS } from "@/lib/domain";
import type { Category, Product } from "@/types";

interface MenuCatalogProps {
  initialPageItems: Product[];
  initialFilteredTotal: number;
  totalCatalogCount: number;
  hasServerFilter: boolean;
  initialPage: number;
  categories: Category[];
  categoryCounts: Record<string, number>;
  origins: string[];
  maxCatalogPrice: number;
  initialCategories: string[];
  initialOrigins: string[];
  initialQuery: string;
  initialMinPrice?: number;
  initialMaxPrice?: number;
}

const PRICE_STEP = 50_000;
const PAGE_SIZE = 12;

export function MenuCatalog({
  initialPageItems,
  initialFilteredTotal,
  totalCatalogCount,
  hasServerFilter,
  initialPage,
  categories,
  categoryCounts,
  origins,
  maxCatalogPrice,
  initialCategories,
  initialOrigins,
  initialQuery,
  initialMinPrice,
  initialMaxPrice,
}: MenuCatalogProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategories, setSelectedCategories] =
    useState<string[]>(initialCategories);
  const [selectedOrigins, setSelectedOrigins] =
    useState<string[]>(initialOrigins);
  const [minPrice, setMinPrice] = useState<number>(
    initialMinPrice !== undefined
      ? Math.max(0, Math.min(initialMinPrice, maxCatalogPrice - PRICE_STEP))
      : 0
  );
  const [maxPrice, setMaxPrice] = useState<number>(
    initialMaxPrice !== undefined
      ? Math.max(PRICE_STEP, Math.min(initialMaxPrice, maxCatalogPrice))
      : maxCatalogPrice
  );
  const [page, setPage] = useState(initialPage);
  const [userInteracted, setUserInteracted] = useState(false);
  const topRef = useRef<HTMLDivElement | null>(null);

  const hasActiveFilter =
    query.trim().length > 0 ||
    selectedCategories.length > 0 ||
    selectedOrigins.length > 0 ||
    minPrice > 0 ||
    maxPrice < maxCatalogPrice;

  const {
    loadedItems,
    allLoaded,
    backgroundLoading,
    totalCount,
    ensureRangeLoaded,
    isRangeReady,
    getUnfilteredSlice,
  } = useProgressiveList<Product>({
    initialItems: hasServerFilter ? [] : initialPageItems,
    totalCount: totalCatalogCount,
    batchSize: PAGE_SIZE,
    fetchUrl: "/api/products",
    initialOffset: hasServerFilter ? 0 : (initialPage - 1) * PAGE_SIZE,
    urgent: hasActiveFilter && userInteracted,
  });

  const didMountRef = useRef(false);
  const initialCategoryKey = initialCategories.join(",");
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    setSelectedCategories(initialCategories);
    setPage(1);
    setUserInteracted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategoryKey]);

  // Sync URL query params without full server round-trip
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    selectedCategories.forEach((c) => params.append("category", c));
    selectedOrigins.forEach((o) => params.append("origin", o));
    if (minPrice > 0) params.set("minPrice", String(minPrice));
    if (maxPrice < maxCatalogPrice) params.set("maxPrice", String(maxPrice));
    if (page > 1) params.set("page", String(page));

    const qs = params.toString();
    const nextUrl = qs ? `/menu?${qs}` : "/menu";
    window.history.replaceState(null, "", nextUrl);
  }, [
    query,
    selectedCategories,
    selectedOrigins,
    minPrice,
    maxPrice,
    maxCatalogPrice,
    page,
  ]);

  function toggleItem(list: string[], value: string): string[] {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  }

  function resetFilters() {
    setUserInteracted(true);
    setQuery("");
    setSelectedCategories([]);
    setSelectedOrigins([]);
    setMinPrice(0);
    setMaxPrice(maxCatalogPrice);
    setPage(1);
  }

  const filteredLoaded = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return loadedItems.filter((p) => {
      if (
        selectedCategories.length > 0 &&
        (!p.category || !selectedCategories.includes(p.category.slug))
      ) {
        return false;
      }
      if (selectedOrigins.length > 0 && !selectedOrigins.includes(p.origin)) {
        return false;
      }
      if (p.price < minPrice || p.price > maxPrice) return false;
      if (keyword && !p.name.toLowerCase().includes(keyword)) return false;
      return true;
    });
  }, [
    loadedItems,
    query,
    selectedCategories,
    selectedOrigins,
    minPrice,
    maxPrice,
  ]);

  // Use initial server-filtered slice until full catalog finishes loading or user changes filter/page
  const useServerFilteredSnapshot =
    hasServerFilter && !allLoaded && !userInteracted && page === initialPage;

  const effectiveTotal = useServerFilteredSnapshot
    ? initialFilteredTotal
    : hasActiveFilter
      ? filteredLoaded.length
      : totalCount;

  const totalPages = Math.max(1, Math.ceil(effectiveTotal / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const endIdx = startIdx + PAGE_SIZE;

  useEffect(() => {
    if (!hasActiveFilter) {
      ensureRangeLoaded(startIdx, endIdx);
    }
  }, [hasActiveFilter, startIdx, endIdx, ensureRangeLoaded]);

  const pageReady = useServerFilteredSnapshot
    ? true
    : hasActiveFilter
      ? allLoaded || filteredLoaded.length > 0
      : isRangeReady(startIdx, endIdx);

  const pageProducts = useServerFilteredSnapshot
    ? initialPageItems
    : hasActiveFilter
      ? filteredLoaded.slice(startIdx, endIdx)
      : getUnfilteredSlice(startIdx, endIdx);

  function handlePageChange(nextPage: number) {
    setUserInteracted(true);
    setPage(nextPage);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const minPercent = (minPrice / maxCatalogPrice) * 100;
  const maxPercent = (maxPrice / maxCatalogPrice) * 100;

  return (
    <div ref={topRef} className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
      {/* Filter sidebar */}
      <aside className="h-fit space-y-6 border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
          <h2 className="text-sm font-semibold text-stone-900">Bộ lọc</h2>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#722F37] hover:underline"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        {/* Search */}
        <div>
          <label
            htmlFor="menu-search"
            className="block text-xs font-semibold uppercase tracking-wider text-stone-500"
          >
            Tìm theo tên
          </label>
          <input
            id="menu-search"
            type="search"
            maxLength={INPUT_LIMITS.searchMax}
            value={query}
            onChange={(e) => {
              setUserInteracted(true);
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Nhập tên rượu..."
            className="mt-2 w-full border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-600 focus:outline-none"
          />
        </div>

        {/* Category checkboxes */}
        <fieldset className="border-t border-stone-200 pt-5">
          <legend className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Loại rượu
          </legend>
          <div className="mt-3 space-y-2.5">
            {categories.map((cat) => {
              const checked = selectedCategories.includes(cat.slug);
              const count = categoryCounts[cat.slug] ?? 0;
              return (
                <label
                  key={cat.id}
                  className="flex cursor-pointer items-center justify-between gap-2 text-sm text-stone-700 hover:text-stone-900"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setUserInteracted(true);
                        setSelectedCategories((prev) =>
                          toggleItem(prev, cat.slug)
                        );
                        setPage(1);
                      }}
                      className="h-4 w-4 cursor-pointer accent-[#722F37]"
                    />
                    <span className={checked ? "font-medium text-stone-900" : ""}>
                      {cat.name}
                    </span>
                  </span>
                  <span className="text-xs text-stone-400 tabular-nums">
                    {count}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Dual-thumb Price Slider */}
        <div className="border-t border-stone-200 pt-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Mức giá
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-stone-800 tabular-nums">
            <span>{formatVnd(minPrice)}</span>
            <span className="text-stone-400">—</span>
            <span>{formatVnd(maxPrice)}</span>
          </div>

          <div className="relative mt-4 flex h-6 items-center">
            <div className="h-1.5 w-full rounded-full bg-stone-200" />
            <div
              className="absolute h-1.5 rounded-full bg-[#722F37]"
              style={{
                left: `${minPercent}%`,
                right: `${100 - maxPercent}%`,
              }}
            />
            <input
              type="range"
              aria-label="Giá tối thiểu"
              min={0}
              max={maxCatalogPrice}
              step={PRICE_STEP}
              value={minPrice}
              onChange={(e) => {
                setUserInteracted(true);
                const val = Number(e.target.value);
                setMinPrice(Math.min(val, maxPrice - PRICE_STEP));
                setPage(1);
              }}
              className={`price-range-input absolute inset-0 h-6 w-full ${
                minPrice > maxCatalogPrice - PRICE_STEP * 2 ? "z-20" : "z-10"
              }`}
            />
            <input
              type="range"
              aria-label="Giá tối đa"
              min={0}
              max={maxCatalogPrice}
              step={PRICE_STEP}
              value={maxPrice}
              onChange={(e) => {
                setUserInteracted(true);
                const val = Number(e.target.value);
                setMaxPrice(Math.max(val, minPrice + PRICE_STEP));
                setPage(1);
              }}
              className="price-range-input absolute inset-0 z-10 h-6 w-full"
            />
          </div>

          <div className="mt-1 flex justify-between text-[11px] text-stone-400 tabular-nums">
            <span>0 ₫</span>
            <span>{formatVnd(maxCatalogPrice)}</span>
          </div>
        </div>

        {/* Origin checkboxes */}
        {origins.length > 0 && (
          <fieldset className="border-t border-stone-200 pt-5">
            <legend className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Xuất xứ
            </legend>
            <div className="mt-3 space-y-2">
              {origins.map((origin) => {
                const checked = selectedOrigins.includes(origin);
                return (
                  <label
                    key={origin}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-stone-700 hover:text-stone-900"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setUserInteracted(true);
                        setSelectedOrigins((prev) => toggleItem(prev, origin));
                        setPage(1);
                      }}
                      className="h-4 w-4 cursor-pointer accent-[#722F37]"
                    />
                    <span className={checked ? "font-medium text-stone-900" : ""}>
                      {origin}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </aside>

      {/* Product Grid + Pagination */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 text-xs text-stone-500">
          <span className="tabular-nums">
            Tìm thấy <strong className="text-stone-800">{effectiveTotal}</strong> /{" "}
            {totalCatalogCount} sản phẩm
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary px-3 py-1 text-xs font-medium"
            >
              Đặt lại bộ lọc
            </button>
          )}
        </div>

        {!pageReady ? (
          <ProductGridSkeleton count={6} cols="sm:grid-cols-2 xl:grid-cols-3" />
        ) : effectiveTotal === 0 ? (
          <div className="animate-fade-in border border-stone-200 bg-white p-10 text-center">
            <p className="text-sm text-stone-600">
              Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary mt-4 px-4 py-2 text-xs font-medium"
            >
              Xem toàn bộ danh mục
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {pageProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <Pagination
              page={safePage}
              totalItems={effectiveTotal}
              pageSize={PAGE_SIZE}
              onPageChange={handlePageChange}
              backgroundLoading={backgroundLoading}
              itemLabel="chai rượu"
            />
          </div>
        )}
      </div>
    </div>
  );
}
