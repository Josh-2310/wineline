import { ProductGridSkeleton } from "@/components/Skeletons";

export default function StoreHomeLoading() {
  return (
    <div role="status" aria-label="Đang tải trang chủ">
      {/* Hero skeleton */}
      <section className="border-b border-stone-200 bg-stone-900">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-xl space-y-4">
            <div className="h-3 w-44 animate-pulse bg-stone-700/70" />
            <div className="h-9 w-full animate-pulse bg-stone-700/70" />
            <div className="h-9 w-3/4 animate-pulse bg-stone-700/70" />
            <div className="h-4 w-5/6 animate-pulse bg-stone-800" />
            <div className="pt-4">
              <div className="h-11 w-32 animate-pulse bg-[#722F37]/70" />
            </div>
          </div>
        </div>
      </section>

      {/* Highlights skeleton */}
      <section className="border-b border-stone-200">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-4 w-36" />
              <div className="skeleton h-3.5 w-full" />
              <div className="skeleton h-3.5 w-4/5" />
            </div>
          ))}
        </div>
      </section>

      {/* Categories skeleton */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex items-center justify-between">
          <div className="skeleton h-6 w-48" />
          <div className="skeleton h-4 w-24" />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="space-y-3 border border-stone-200 bg-white p-4"
            >
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-3/4" />
              <div className="skeleton mt-4 h-3 w-20" />
            </div>
          ))}
        </div>
      </section>

      {/* Featured bottles skeleton */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="skeleton h-6 w-40" />
          <div className="skeleton h-4 w-28" />
        </div>
        <ProductGridSkeleton count={4} />
      </section>
    </div>
  );
}
