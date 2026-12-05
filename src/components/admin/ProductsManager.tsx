"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Pagination } from "@/components/Pagination";
import { useProgressiveList } from "@/components/useProgressiveList";
import {
  formatVnd,
  INPUT_LIMITS,
  validateProductFields,
  type ProductFieldErrors,
} from "@/lib/domain";
import type { Category, Product } from "@/types";

const PAGE_SIZE = 10;

interface ProductFormState {
  id: string | null;
  name: string;
  category_id: string;
  origin: string;
  volume_ml: string;
  abv: string;
  price: string;
  stock: string;
  is_active: boolean;
  image_url: string;
  tasting_notes: string;
  food_pairing: string;
  storage_guide: string;
}

function emptyForm(defaultCategoryId: string): ProductFormState {
  return {
    id: null,
    name: "",
    category_id: defaultCategoryId,
    origin: "",
    volume_ml: "750",
    abv: "13.5",
    price: "",
    stock: "10",
    is_active: true,
    image_url: "",
    tasting_notes: "",
    food_pairing: "",
    storage_guide: "",
  };
}

export function ProductsManager({
  initialProducts,
  initialTotal,
  categories,
}: {
  initialProducts: Product[];
  initialTotal: number;
  categories: Category[];
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<ProductFormState | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ProductFieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasFilter = Boolean(search.trim() || categoryFilter);

  const {
    loadedItems: products,
    allLoaded,
    backgroundLoading,
    totalCount,
    ensureRangeLoaded,
    isRangeReady,
    getUnfilteredSlice,
    prependItem,
    updateItem,
    removeItem,
  } = useProgressiveList<Product>({
    initialItems: initialProducts,
    totalCount: initialTotal,
    batchSize: PAGE_SIZE,
    fetchUrl: "/api/admin/products",
    urgent: hasFilter,
  });

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.category_id !== categoryFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.origin.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, search, categoryFilter]);

  const effectiveTotal = hasFilter ? filteredProducts.length : totalCount;
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const endIdx = startIdx + PAGE_SIZE;

  useEffect(() => {
    if (!hasFilter) {
      ensureRangeLoaded(startIdx, endIdx);
    }
  }, [hasFilter, startIdx, endIdx, ensureRangeLoaded]);

  const pageReady = hasFilter
    ? allLoaded || filteredProducts.length > 0
    : isRangeReady(startIdx, endIdx);

  const pageProducts = hasFilter
    ? filteredProducts.slice(startIdx, endIdx)
    : getUnfilteredSlice(startIdx, endIdx);

  function openCreate() {
    setError(null);
    setFieldErrors({});
    setEditing(emptyForm(categories[0]?.id ?? ""));
  }

  function openEdit(product: Product) {
    setError(null);
    setFieldErrors({});
    setEditing({
      id: product.id,
      name: product.name,
      category_id: product.category_id,
      origin: product.origin,
      volume_ml: String(product.volume_ml),
      abv: String(product.abv),
      price: String(product.price),
      stock: String(product.stock),
      is_active: product.is_active,
      image_url: product.image_url ?? "",
      tasting_notes: product.tasting_notes,
      food_pairing: product.food_pairing,
      storage_guide: product.storage_guide,
    });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);

    const payload = {
      name: editing.name,
      category_id: editing.category_id,
      origin: editing.origin,
      volume_ml: Number(editing.volume_ml),
      abv: Number(editing.abv),
      price: Number(editing.price),
      stock: Number(editing.stock),
      is_active: editing.is_active,
      image_url: editing.image_url || null,
      tasting_notes: editing.tasting_notes,
      food_pairing: editing.food_pairing,
      storage_guide: editing.storage_guide,
    };

    const validation = validateProductFields(payload);
    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    try {
      const url = editing.id
        ? `/api/admin/products/${editing.id}`
        : "/api/admin/products";
      const method = editing.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setError(body.error ?? "Không thể lưu sản phẩm.");
        return;
      }

      const saved = {
        ...(body.product as Product),
        abv: Number((body.product as Product).abv),
      };
      if (editing.id) {
        updateItem(saved.id, () => saved);
      } else {
        prependItem(saved);
        setPage(1);
      }
      setEditing(null);
      setFieldErrors({});
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStock(product: Product, delta: number) {
    const nextStock = Math.max(0, product.stock + delta);
    if (nextStock === product.stock) return;
    setError(null);
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    const body = await res.json();
    if (!res.ok) {
      setError(body.error ?? "Không thể cập nhật tồn kho.");
      return;
    }
    const updated = {
      ...(body.product as Product),
      abv: Number((body.product as Product).abv),
    };
    updateItem(product.id, () => updated);
  }

  async function handleToggleActive(product: Product) {
    setError(null);
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !product.is_active }),
    });
    const body = await res.json();
    if (!res.ok) {
      setError(body.error ?? "Không thể đổi trạng thái hiển thị.");
      return;
    }
    const updated = {
      ...(body.product as Product),
      abv: Number((body.product as Product).abv),
    };
    updateItem(product.id, () => updated);
  }

  async function handleDelete(product: Product) {
    if (!confirm(`Xóa sản phẩm "${product.name}"?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });
    const body = await res.json();
    if (!res.ok) {
      setError(body.error ?? "Không thể xóa sản phẩm.");
      return;
    }
    removeItem(product.id);
  }

  const inputClass = (hasErr?: string) =>
    `field mt-2 text-sm ${hasErr ? "field-error" : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            aria-label="Tìm sản phẩm"
            maxLength={INPUT_LIMITS.searchMax}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm tên rượu hoặc xuất xứ…"
            className="field w-64 text-sm"
          />
          <select
            aria-label="Lọc theo danh mục"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="field w-48 text-sm"
          >
            <option value="">Tất cả loại rượu</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <span className="text-xs text-muted tabular-nums">
            ({effectiveTotal}/{totalCount})
          </span>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-primary btn-compact"
        >
          Thêm sản phẩm
        </button>
      </div>

      {error && (
        <p className="rounded-card bg-error-surface px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}

      {editing && (
        <form
          noValidate
          onSubmit={handleSave}
          className="well grained space-y-5 p-6"
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-4">
            <h2 className="text-2xl text-ink">
              {editing.id ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cellar-link text-xs text-muted"
            >
              Đóng
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-ink-2">
                Tên sản phẩm * ({editing.name.length}/
                {INPUT_LIMITS.productNameMax})
              </label>
              <input
                type="text"
                maxLength={INPUT_LIMITS.productNameMax}
                aria-invalid={Boolean(fieldErrors.name) || undefined}
                value={editing.name}
                onChange={(e) => {
                  setEditing({ ...editing, name: e.target.value });
                  setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                className={inputClass(fieldErrors.name)}
              />
              {fieldErrors.name && (
                <p className="field-help field-help-error">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-2">
                Phân loại *
              </label>
              <select
                aria-invalid={Boolean(fieldErrors.category_id) || undefined}
                value={editing.category_id}
                onChange={(e) => {
                  setEditing({ ...editing, category_id: e.target.value });
                  setFieldErrors((p) => ({ ...p, category_id: undefined }));
                }}
                className={inputClass(fieldErrors.category_id)}
              >
                <option value="">Chọn loại rượu</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {fieldErrors.category_id && (
                <p className="field-help field-help-error">
                  {fieldErrors.category_id}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-2">
                Xuất xứ * ({editing.origin.length}/{INPUT_LIMITS.originMax})
              </label>
              <input
                type="text"
                maxLength={INPUT_LIMITS.originMax}
                aria-invalid={Boolean(fieldErrors.origin) || undefined}
                value={editing.origin}
                onChange={(e) => {
                  setEditing({ ...editing, origin: e.target.value });
                  setFieldErrors((p) => ({ ...p, origin: undefined }));
                }}
                placeholder="Pháp, Ý, Nhật Bản…"
                className={inputClass(fieldErrors.origin)}
              />
              {fieldErrors.origin && (
                <p className="field-help field-help-error">
                  {fieldErrors.origin}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-2">
                Giá bán (VNĐ) *
              </label>
              <input
                type="number"
                min={1000}
                max={500000000}
                step={1000}
                aria-invalid={Boolean(fieldErrors.price) || undefined}
                value={editing.price}
                onChange={(e) => {
                  setEditing({ ...editing, price: e.target.value });
                  setFieldErrors((p) => ({ ...p, price: undefined }));
                }}
                className={`${inputClass(fieldErrors.price)} tabular-nums`}
              />
              {fieldErrors.price && (
                <p className="field-help field-help-error">
                  {fieldErrors.price}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-2">
                Tồn kho *
              </label>
              <input
                type="number"
                min={0}
                max={100000}
                aria-invalid={Boolean(fieldErrors.stock) || undefined}
                value={editing.stock}
                onChange={(e) => {
                  setEditing({ ...editing, stock: e.target.value });
                  setFieldErrors((p) => ({ ...p, stock: undefined }));
                }}
                className={`${inputClass(fieldErrors.stock)} tabular-nums`}
              />
              {fieldErrors.stock && (
                <p className="field-help field-help-error">
                  {fieldErrors.stock}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-ink-2">
                  Dung tích (ml) *
                </label>
                <input
                  type="number"
                  min={50}
                  max={10000}
                  aria-invalid={Boolean(fieldErrors.volume_ml) || undefined}
                  value={editing.volume_ml}
                  onChange={(e) => {
                    setEditing({ ...editing, volume_ml: e.target.value });
                    setFieldErrors((p) => ({ ...p, volume_ml: undefined }));
                  }}
                  className={`${inputClass(fieldErrors.volume_ml)} tabular-nums`}
                />
                {fieldErrors.volume_ml && (
                  <p className="field-help field-help-error">
                    {fieldErrors.volume_ml}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-2">
                  Nồng độ (% ABV) *
                </label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  step="0.1"
                  aria-invalid={Boolean(fieldErrors.abv) || undefined}
                  value={editing.abv}
                  onChange={(e) => {
                    setEditing({ ...editing, abv: e.target.value });
                    setFieldErrors((p) => ({ ...p, abv: undefined }));
                  }}
                  className={`${inputClass(fieldErrors.abv)} tabular-nums`}
                />
                {fieldErrors.abv && (
                  <p className="field-help field-help-error">
                    {fieldErrors.abv}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-2">
              URL ảnh sản phẩm (tùy chọn, tối đa {INPUT_LIMITS.imageUrlMax} ký
              tự)
            </label>
            <input
              type="url"
              maxLength={INPUT_LIMITS.imageUrlMax}
              aria-invalid={Boolean(fieldErrors.image_url) || undefined}
              value={editing.image_url}
              onChange={(e) => {
                setEditing({ ...editing, image_url: e.target.value });
                setFieldErrors((p) => ({ ...p, image_url: undefined }));
              }}
              placeholder="https://…"
              className={inputClass(fieldErrors.image_url)}
            />
            {fieldErrors.image_url && (
              <p className="field-help field-help-error">
                {fieldErrors.image_url}
              </p>
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-ink-2">
                Mô tả hương vị ({editing.tasting_notes.length}/
                {INPUT_LIMITS.tastingNotesMax})
              </label>
              <textarea
                rows={3}
                maxLength={INPUT_LIMITS.tastingNotesMax}
                aria-invalid={Boolean(fieldErrors.tasting_notes) || undefined}
                value={editing.tasting_notes}
                onChange={(e) => {
                  setEditing({ ...editing, tasting_notes: e.target.value });
                  setFieldErrors((p) => ({ ...p, tasting_notes: undefined }));
                }}
                className={`${inputClass(fieldErrors.tasting_notes)} py-2.5`}
              />
              {fieldErrors.tasting_notes && (
                <p className="field-help field-help-error">
                  {fieldErrors.tasting_notes}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-2">
                Kết hợp món ăn ({editing.food_pairing.length}/
                {INPUT_LIMITS.foodPairingMax})
              </label>
              <textarea
                rows={3}
                maxLength={INPUT_LIMITS.foodPairingMax}
                aria-invalid={Boolean(fieldErrors.food_pairing) || undefined}
                value={editing.food_pairing}
                onChange={(e) => {
                  setEditing({ ...editing, food_pairing: e.target.value });
                  setFieldErrors((p) => ({ ...p, food_pairing: undefined }));
                }}
                className={`${inputClass(fieldErrors.food_pairing)} py-2.5`}
              />
              {fieldErrors.food_pairing && (
                <p className="field-help field-help-error">
                  {fieldErrors.food_pairing}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-2">
                Hướng dẫn bảo quản ({editing.storage_guide.length}/
                {INPUT_LIMITS.storageGuideMax})
              </label>
              <textarea
                rows={3}
                maxLength={INPUT_LIMITS.storageGuideMax}
                aria-invalid={Boolean(fieldErrors.storage_guide) || undefined}
                value={editing.storage_guide}
                onChange={(e) => {
                  setEditing({ ...editing, storage_guide: e.target.value });
                  setFieldErrors((p) => ({ ...p, storage_guide: undefined }));
                }}
                className={`${inputClass(fieldErrors.storage_guide)} py-2.5`}
              />
              {fieldErrors.storage_guide && (
                <p className="field-help field-help-error">
                  {fieldErrors.storage_guide}
                </p>
              )}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-2">
            <input
              type="checkbox"
              checked={editing.is_active}
              onChange={(e) =>
                setEditing({ ...editing, is_active: e.target.checked })
              }
              className="h-4 w-4 accent-accent"
            />
            Hiển thị sản phẩm trên kệ bán hàng
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className="btn-primary btn-compact"
            >
              {saving ? "Đang lưu…" : "Lưu sản phẩm"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="btn-secondary btn-compact"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-rule text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                Sản phẩm
              </th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Loại</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Giá</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                Tồn kho
              </th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                Hiển thị
              </th>
              <th className="px-4 py-3 text-right font-medium whitespace-nowrap">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule border-b border-rule">
            {!pageReady ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={6} className="px-4 py-3">
                    <div className="skeleton h-10 w-full" />
                  </td>
                </tr>
              ))
            ) : pageProducts.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-muted"
                >
                  Không tìm thấy sản phẩm nào phù hợp.
                </td>
              </tr>
            ) : (
              pageProducts.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors duration-150 hover:bg-paper-2"
                >
                  <td className="px-4 py-4">
                    <p className="font-medium text-ink">{product.name}</p>
                    <p className="mt-0.5 text-xs text-muted tabular-nums">
                      {product.origin}, {product.volume_ml} ml, {product.abv}%
                      ABV
                    </p>
                  </td>
                  <td className="px-4 py-4 text-xs text-ink-2">
                    {product.category?.name ?? "Chưa phân loại"}
                  </td>
                  <td className="price-figure px-4 py-4 text-base">
                    {formatVnd(product.price)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="inline-flex items-center gap-1.5 rounded-pill border border-rule bg-paper-2 px-1">
                      <button
                        type="button"
                        onClick={() => handleQuickStock(product, -1)}
                        disabled={product.stock <= 0}
                        aria-label="Giảm 1 tồn kho"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-pill text-xs text-ink transition-colors duration-150 hover:bg-paper-3 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-medium text-ink tabular-nums">
                        {product.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickStock(product, 1)}
                        aria-label="Tăng 1 tồn kho"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-pill text-xs text-ink transition-colors duration-150 hover:bg-paper-3"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(product)}
                      className={`chip ${
                        product.is_active ? "chip-active" : ""
                      }`}
                    >
                      {product.is_active ? "Đang hiện" : "Đang ẩn"}
                    </button>
                  </td>
                  <td className="px-4 py-4 text-right text-xs whitespace-nowrap">
                    <div className="inline-flex gap-4">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="cellar-link font-medium"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="cellar-link text-muted hover:text-error"
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={safePage}
        totalItems={effectiveTotal}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        backgroundLoading={backgroundLoading}
        itemLabel="sản phẩm"
      />
    </div>
  );
}
