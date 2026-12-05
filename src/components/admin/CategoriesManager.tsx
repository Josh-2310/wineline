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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted tabular-nums">
          Tổng {categories.length} danh mục
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary btn-compact"
        >
          Thêm danh mục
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
              {editing.id ? "Cập nhật danh mục" : "Thêm danh mục mới"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="cellar-link text-xs text-muted"
            >
              Đóng
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="cat-name"
                className="block text-sm font-medium text-ink-2"
              >
                Tên danh mục * ({editing.name.length}/
                {INPUT_LIMITS.categoryNameMax})
              </label>
              <input
                id="cat-name"
                type="text"
                maxLength={INPUT_LIMITS.categoryNameMax}
                aria-invalid={Boolean(fieldErrors.name) || undefined}
                value={editing.name}
                onChange={(e) => {
                  setEditing({ ...editing, name: e.target.value });
                  setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                placeholder="Vang hồng, Sake, Cognac…"
                className={`field mt-2 text-sm ${
                  fieldErrors.name ? "field-error" : ""
                }`}
              />
              {fieldErrors.name && (
                <p className="field-help field-help-error">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cat-sort"
                className="block text-sm font-medium text-ink-2"
              >
                Thứ tự hiển thị (0 đến 999)
              </label>
              <input
                id="cat-sort"
                type="number"
                min={0}
                max={999}
                aria-invalid={Boolean(fieldErrors.sort_order) || undefined}
                value={editing.sort_order}
                onChange={(e) => {
                  setEditing({ ...editing, sort_order: e.target.value });
                  setFieldErrors((p) => ({ ...p, sort_order: undefined }));
                }}
                className={`field mt-2 text-sm tabular-nums ${
                  fieldErrors.sort_order ? "field-error" : ""
                }`}
              />
              {fieldErrors.sort_order && (
                <p className="field-help field-help-error">
                  {fieldErrors.sort_order}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="cat-desc"
              className="block text-sm font-medium text-ink-2"
            >
              Mô tả ngắn ({editing.description.length}/
              {INPUT_LIMITS.categoryDescMax})
            </label>
            <textarea
              id="cat-desc"
              rows={2}
              maxLength={INPUT_LIMITS.categoryDescMax}
              aria-invalid={Boolean(fieldErrors.description) || undefined}
              value={editing.description}
              onChange={(e) => {
                setEditing({ ...editing, description: e.target.value });
                setFieldErrors((p) => ({ ...p, description: undefined }));
              }}
              className={`field mt-2 py-2.5 text-sm ${
                fieldErrors.description ? "field-error" : ""
              }`}
            />
            {fieldErrors.description && (
              <p className="field-help field-help-error">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className="btn-primary btn-compact"
            >
              {saving ? "Đang lưu…" : "Lưu danh mục"}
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
              <th className="px-4 py-3 font-medium whitespace-nowrap">Thứ tự</th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                Tên danh mục
              </th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">
                 Đường dẫn
              </th>
              <th className="px-4 py-3 font-medium whitespace-nowrap">Mô tả</th>
              <th className="px-4 py-3 text-right font-medium whitespace-nowrap">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule border-b border-rule">
            {pageCategories.map((cat) => (
              <tr
                key={cat.id}
                className="transition-colors duration-150 hover:bg-paper-2"
              >
                <td className="px-4 py-4 text-xs tabular-nums text-muted">
                  {cat.sort_order}
                </td>
                <td className="px-4 py-4 font-medium text-ink">{cat.name}</td>
                <td className="px-4 py-4 text-xs text-muted">{cat.slug}</td>
                <td className="px-4 py-4 text-sm text-ink-2">
                  {cat.description || "Chưa có"}
                </td>
                <td className="px-4 py-4 text-right text-xs whitespace-nowrap">
                  <div className="inline-flex gap-4">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="cellar-link font-medium"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="cellar-link text-muted hover:text-error"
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
