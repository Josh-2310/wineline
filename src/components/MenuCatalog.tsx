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
    setSelectedOrigins(initialOrigins);
    setQuery(initialQuery);
    setPage(initialPage);
    setUserInteracted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategoryKey, initialPage]);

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
    <div
      ref={topRef}
      className="mt-10 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]"
    >
      <aside className="well grained h-fit space-y-6 p-6">
        <div className="flex items-baseline justify-between border-b border-rule pb-4">
          <h2 className="text-xl text-ink">Bộ lọc</h2>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="cellar-link text-xs"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        <div>
          <label
            htmlFor="menu-search"
            className="block text-sm font-medium text-muted"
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
            placeholder="Nhập tên rượu…"
            className="field mt-2 text-sm"
          />
        </div>

        <fieldset className="border-t border-rule pt-5">
          <legend className="text-sm font-medium text-muted">Loại rượu</legend>
          <div className="mt-3 space-y-2.5">
            {categories.map((cat) => {
              const checked = selectedCategories.includes(cat.slug);
              const count = categoryCounts[cat.slug] ?? 0;
              return (
                <label
                  key={cat.id}
                  className="flex cursor-pointer items-center justify-between gap-2 py-0.5 text-sm text-ink-2 transition-colors duration-150 hover:text-ink"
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
                      className="h-4 w-4 cursor-pointer accent-accent"
                    />
                    <span className={checked ? "font-medium text-ink" : ""}>
                      {cat.name}
                    </span>
                  </span>
                  <span className="text-xs text-muted tabular-nums">
                    {count}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="border-t border-rule pt-5">
          <p className="text-sm font-medium text-muted">Khoảng giá</p>

          <div className="mt-3 flex items-center justify-between text-xs font-medium text-ink tabular-nums">
            <span>{formatVnd(minPrice)}</span>
            <span className="text-muted">đến</span>
            <span>{formatVnd(maxPrice)}</span>
          </div>

          <div className="relative mt-4 flex h-6 items-center">
            <div className="h-1.5 w-full rounded-pill bg-rule" />
            <div
              className="absolute h-1.5 rounded-pill bg-accent"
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

          <div className="mt-1 flex justify-between text-xs text-muted tabular-nums">
            <span>0 ₫</span>
            <span>{formatVnd(maxCatalogPrice)}</span>
          </div>
        </div>

        {origins.length > 0 && (
          <fieldset className="border-t border-rule pt-5">
            <legend className="text-sm font-medium text-muted">Xuất xứ</legend>
            <div className="mt-3 space-y-2.5">
              {origins.map((origin) => {
                const checked = selectedOrigins.includes(origin);
                return (
                  <label
                    key={origin}
                    className="flex cursor-pointer items-center gap-2.5 py-0.5 text-sm text-ink-2 transition-colors duration-150 hover:text-ink"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setUserInteracted(true);
                        setSelectedOrigins((prev) => toggleItem(prev, origin));
                        setPage(1);
                      }}
                      className="h-4 w-4 cursor-pointer accent-accent"
                    />
                    <span className={checked ? "font-medium text-ink" : ""}>
                      {origin}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </aside>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 text-sm text-muted">
          <span className="tabular-nums">
            Có <strong className="font-medium text-ink">{effectiveTotal}</strong>{" "}
            trên {totalCatalogCount} chai rượu
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary btn-compact"
            >
              Đặt lại bộ lọc
            </button>
          )}
        </div>

        {!pageReady ? (
          <ProductGridSkeleton
            count={6}
            cols="sm:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))]"
          />
        ) : effectiveTotal === 0 ? (
          <div className="well p-12 text-center">
            <p className="text-base text-ink-2">
              Chưa có chai rượu nào khớp với bộ lọc đang chọn.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary btn-compact mt-5"
            >
              Mở lại toàn bộ kệ rượu
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid gap-8 sm:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))]">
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
