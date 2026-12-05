import { ProductGridSkeleton } from "@/components/Skeletons";

export default function MenuLoading() {
  return (
    <div
      role="status"
      aria-label="Đang tải menu rượu"
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6"
    >
      <div className="border-b border-stone-200 pb-5">
        <div className="skeleton h-7 w-40" />
        <div className="skeleton mt-2 h-4 w-96 max-w-full" />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit space-y-6 border border-stone-200 bg-white p-5">
          <div className="skeleton h-4 w-20" />
          <div className="space-y-2">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-9 w-full" />
          </div>
          <div className="space-y-3 border-t border-stone-200 pt-5">
            <div className="skeleton h-3 w-20" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="skeleton h-4 w-28" />
                <div className="skeleton h-4 w-6" />
              </div>
            ))}
          </div>
          <div className="space-y-3 border-t border-stone-200 pt-5">
            <div className="skeleton h-3 w-16" />
            <div className="skeleton h-5 w-full" />
          </div>
        </aside>

        <div>
          <div className="pb-4">
            <div className="skeleton h-4 w-44" />
          </div>
          <ProductGridSkeleton count={6} cols="sm:grid-cols-2 xl:grid-cols-3" />
        </div>
      </div>
    </div>
  );
}
