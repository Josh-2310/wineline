"use client";

import { useState, type FormEvent } from "react";
import {
  formatVnd,
  validateProductFields,
  type ProductFieldErrors,
} from "@/lib/domain";
import type { Category, Product } from "@/types";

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
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [editing, setEditing] = useState<ProductFormState | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ProductFieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      const saved = body.product as Product;
      if (editing.id) {
        setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      } else {
        setProducts((prev) => [saved, ...prev]);
      }
      setEditing(null);
      setFieldErrors({});
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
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
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? (body.product as Product) : p))
    );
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
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
  }

  const inputClass = (hasErr?: string) =>
    `mt-1 w-full border px-3 py-2 text-sm focus:outline-none ${
      hasErr ? "border-red-500" : "border-stone-300 focus:border-stone-600"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-stone-500 tabular-nums">
          Tổng {products.length} sản phẩm
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary px-4 py-2 text-xs font-medium"
        >
          + Thêm sản phẩm
        </button>
      </div>

      {error && (
        <p className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
          {error}
        </p>
      )}

      {editing && (
        <form
          noValidate
          onSubmit={handleSave}
          className="space-y-4 border border-stone-300 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-stone-900">
              {editing.id ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-stone-500 hover:text-stone-900"
            >
              Đóng
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Tên sản phẩm *
              </label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => {
                  setEditing({ ...editing, name: e.target.value });
                  setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                className={inputClass(fieldErrors.name)}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Phân loại *
              </label>
              <select
                value={editing.category_id}
                onChange={(e) => {
                  setEditing({ ...editing, category_id: e.target.value });
                  setFieldErrors((p) => ({ ...p, category_id: undefined }));
                }}
                className={`${inputClass(fieldErrors.category_id)} bg-white`}
              >
                <option value="">-- Chọn loại rượu --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {fieldErrors.category_id && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.category_id}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Xuất xứ *
              </label>
              <input
                type="text"
                value={editing.origin}
                onChange={(e) => {
                  setEditing({ ...editing, origin: e.target.value });
                  setFieldErrors((p) => ({ ...p, origin: undefined }));
                }}
                placeholder="Pháp, Ý, Nhật Bản..."
                className={inputClass(fieldErrors.origin)}
              />
              {fieldErrors.origin && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.origin}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Giá bán (VNĐ) *
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                value={editing.price}
                onChange={(e) => {
                  setEditing({ ...editing, price: e.target.value });
                  setFieldErrors((p) => ({ ...p, price: undefined }));
                }}
                className={`${inputClass(fieldErrors.price)} tabular-nums`}
              />
              {fieldErrors.price && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.price}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Tồn kho *
              </label>
              <input
                type="number"
                min={0}
                value={editing.stock}
                onChange={(e) => {
                  setEditing({ ...editing, stock: e.target.value });
                  setFieldErrors((p) => ({ ...p, stock: undefined }));
                }}
                className={`${inputClass(fieldErrors.stock)} tabular-nums`}
              />
              {fieldErrors.stock && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.stock}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Dung tích (ml) *
                </label>
                <input
                  type="number"
                  min={50}
                  max={10000}
                  value={editing.volume_ml}
                  onChange={(e) => {
                    setEditing({ ...editing, volume_ml: e.target.value });
                    setFieldErrors((p) => ({ ...p, volume_ml: undefined }));
                  }}
                  className={`${inputClass(fieldErrors.volume_ml)} tabular-nums`}
                />
                {fieldErrors.volume_ml && (
                  <p className="mt-1 text-xs text-red-700">
                    {fieldErrors.volume_ml}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Nồng độ (% ABV) *
                </label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  step="0.1"
                  value={editing.abv}
                  onChange={(e) => {
                    setEditing({ ...editing, abv: e.target.value });
                    setFieldErrors((p) => ({ ...p, abv: undefined }));
                  }}
                  className={`${inputClass(fieldErrors.abv)} tabular-nums`}
                />
                {fieldErrors.abv && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.abv}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700">
              URL ảnh sản phẩm (tùy chọn)
            </label>
            <input
              type="url"
              value={editing.image_url}
              onChange={(e) => {
                setEditing({ ...editing, image_url: e.target.value });
                setFieldErrors((p) => ({ ...p, image_url: undefined }));
              }}
              placeholder="https://..."
              className={inputClass(fieldErrors.image_url)}
            />
            {fieldErrors.image_url && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.image_url}</p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Mô tả hương vị
              </label>
              <textarea
                rows={3}
                value={editing.tasting_notes}
                onChange={(e) =>
                  setEditing({ ...editing, tasting_notes: e.target.value })
                }
                className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm focus:border-stone-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Kết hợp món ăn
              </label>
              <textarea
                rows={3}
                value={editing.food_pairing}
                onChange={(e) =>
                  setEditing({ ...editing, food_pairing: e.target.value })
                }
                className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm focus:border-stone-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Hướng dẫn bảo quản
              </label>
              <textarea
                rows={3}
                value={editing.storage_guide}
                onChange={(e) =>
                  setEditing({ ...editing, storage_guide: e.target.value })
                }
                className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm focus:border-stone-600 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-700">
            <input
              type="checkbox"
              checked={editing.is_active}
              onChange={(e) =>
                setEditing({ ...editing, is_active: e.target.checked })
              }
              className="accent-[#722F37]"
            />
            Hiển thị sản phẩm trên trang bán hàng
          </label>

          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-5 py-2 text-xs font-medium disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Lưu sản phẩm"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="btn-secondary px-4 py-2 text-xs font-medium"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
            <tr>
              <th className="px-4 py-3 font-medium">Sản phẩm</th>
              <th className="px-4 py-3 font-medium">Loại</th>
              <th className="px-4 py-3 font-medium">Giá</th>
              <th className="px-4 py-3 font-medium">Tồn kho</th>
              <th className="px-4 py-3 font-medium">Hiển thị</th>
              <th className="px-4 py-3 text-right font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-stone-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-stone-900">{product.name}</p>
                  <p className="text-xs text-stone-500 tabular-nums">
                    {product.origin} · {product.volume_ml}ml · {product.abv}% ABV
                  </p>
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">
                  {product.category?.name ?? "—"}
                </td>
                <td className="px-4 py-3 font-medium tabular-nums">
                  {formatVnd(product.price)}
                </td>
                <td className="px-4 py-3 tabular-nums">{product.stock}</td>
                <td className="px-4 py-3 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(product)}
                    className={`border px-2.5 py-1 ${
                      product.is_active
                        ? "border-stone-300 text-stone-800 hover:bg-stone-100"
                        : "border-stone-200 bg-stone-100 text-stone-500"
                    }`}
                  >
                    {product.is_active ? "Đang hiện" : "Đang ẩn"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right text-xs">
                  <div className="inline-flex gap-3">
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="font-medium text-stone-700 hover:text-[#722F37]"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      className="text-stone-500 hover:text-red-700"
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
