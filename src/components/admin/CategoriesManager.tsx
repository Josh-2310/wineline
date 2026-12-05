"use client";

import { useState, type FormEvent } from "react";
import { Pagination } from "@/components/Pagination";
import {
  INPUT_LIMITS,
  validateCategoryFields,
  type CategoryFieldErrors,
} from "@/lib/domain";
import type { Category } from "@/types";

const PAGE_SIZE = 10;

interface CategoryFormState {
  id: string | null;
  name: string;
  description: string;
  sort_order: string;
}

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<CategoryFormState | null>(null);
  const [fieldErrors, setFieldErrors] = useState<CategoryFieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setError(null);
    setFieldErrors({});
    setEditing({
      id: null,
      name: "",
      description: "",
      sort_order: String(categories.length + 1),
    });
  }

  function openEdit(cat: Category) {
    setError(null);
    setFieldErrors({});
    setEditing({
      id: cat.id,
      name: cat.name,
      description: cat.description,
      sort_order: String(cat.sort_order),
    });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);

    const payload = {
      name: editing.name,
      description: editing.description,
      sort_order: Number(editing.sort_order),
    };

    const errors = validateCategoryFields(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const url = editing.id
        ? `/api/admin/categories/${editing.id}`
        : "/api/admin/categories";
      const method = editing.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setError(body.error ?? "Không thể lưu danh mục.");
        return;
      }

      const saved = body.category as Category;
      if (editing.id) {
        setCategories((prev) =>
          prev
            .map((c) => (c.id === saved.id ? saved : c))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        setCategories((prev) =>
          [...prev, saved].sort((a, b) => a.sort_order - b.sort_order)
        );
      }
      setEditing(null);
      setFieldErrors({});
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat: Category) {
    if (!confirm(`Xóa danh mục "${cat.name}"?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    const body = await res.json();
    if (!res.ok) {
      setError(body.error ?? "Không thể xóa danh mục.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
  }

  const totalPages = Math.max(1, Math.ceil(categories.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const pageCategories = categories.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-stone-500 tabular-nums">
          Tổng {categories.length} danh mục
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary px-4 py-2 text-xs font-medium"
        >
          + Thêm danh mục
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
              {editing.id ? "Cập nhật danh mục" : "Thêm danh mục mới"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-stone-500 hover:text-stone-900"
            >
              Đóng
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-stone-700">
                Tên danh mục * ({editing.name.length}/{INPUT_LIMITS.categoryNameMax})
              </label>
              <input
                type="text"
                maxLength={INPUT_LIMITS.categoryNameMax}
                value={editing.name}
                onChange={(e) => {
                  setEditing({ ...editing, name: e.target.value });
                  setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                placeholder="Vang hồng, Sake, Cognac..."
                className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none ${
                  fieldErrors.name
                    ? "border-red-500"
                    : "border-stone-300 focus:border-stone-600"
                }`}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Thứ tự hiển thị (0–999)
              </label>
              <input
                type="number"
                min={0}
                max={999}
                value={editing.sort_order}
                onChange={(e) => {
                  setEditing({ ...editing, sort_order: e.target.value });
                  setFieldErrors((p) => ({ ...p, sort_order: undefined }));
                }}
                className={`mt-1 w-full border px-3 py-2 text-sm tabular-nums focus:outline-none ${
                  fieldErrors.sort_order
                    ? "border-red-500"
                    : "border-stone-300 focus:border-stone-600"
                }`}
              />
              {fieldErrors.sort_order && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.sort_order}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700">
              Mô tả ngắn ({editing.description.length}/
              {INPUT_LIMITS.categoryDescMax})
            </label>
            <textarea
              rows={2}
              maxLength={INPUT_LIMITS.categoryDescMax}
              value={editing.description}
              onChange={(e) => {
                setEditing({ ...editing, description: e.target.value });
                setFieldErrors((p) => ({ ...p, description: undefined }));
              }}
              className={`mt-1 w-full border px-3 py-2 text-sm focus:outline-none ${
                fieldErrors.description
                  ? "border-red-500"
                  : "border-stone-300 focus:border-stone-600"
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-red-700">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="flex gap-2.5">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-5 py-2 text-xs font-medium disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Lưu danh mục"}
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
              <th className="px-4 py-3 font-medium">Thứ tự</th>
              <th className="px-4 py-3 font-medium">Tên danh mục</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">Mô tả</th>
              <th className="px-4 py-3 text-right font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {pageCategories.map((cat) => (
              <tr key={cat.id} className="hover:bg-stone-50">
                <td className="px-4 py-3 text-xs tabular-nums text-stone-600">
                  {cat.sort_order}
                </td>
                <td className="px-4 py-3 font-medium text-stone-900">
                  {cat.name}
                </td>
                <td className="px-4 py-3 text-xs text-stone-500">
                  {cat.slug}
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">
                  {cat.description || "—"}
                </td>
                <td className="px-4 py-3 text-right text-xs">
                  <div className="inline-flex gap-3">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="font-medium text-stone-700 hover:text-[#722F37]"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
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

      <Pagination
        page={safePage}
        totalItems={categories.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        itemLabel="danh mục"
      />
    </div>
  );
}
