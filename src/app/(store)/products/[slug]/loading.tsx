import { ProductGridSkeleton } from "@/components/Skeletons";

export default function ProductDetailLoading() {
  return (
    <div
      role="status"
      aria-label="Đang tải chi tiết sản phẩm"
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6"
    >
      <div className="skeleton h-3.5 w-56" />

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="border border-stone-200 bg-white">
          <div className="skeleton aspect-[4/5] w-full" />
        </div>

        <div className="space-y-4">
          <div className="skeleton h-3.5 w-36" />
          <div className="skeleton h-8 w-4/5" />
          <div className="skeleton h-7 w-36" />

          <div className="mt-6 grid grid-cols-3 gap-4 border-y border-stone-200 py-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="skeleton h-3 w-16" />
                <div className="skeleton h-4 w-20" />
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-3 pt-2">
            <div className="skeleton h-11 w-28" />
            <div className="skeleton h-11 flex-1" />
          </div>

          <div className="mt-8 space-y-5 border-t border-stone-200 pt-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="skeleton h-4 w-36" />
                <div className="skeleton h-3.5 w-full" />
                <div className="skeleton h-3.5 w-4/5" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-16 border-t border-stone-200 pt-10">
        <div className="skeleton mb-5 h-5 w-44" />
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}
