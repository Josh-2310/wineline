import { ProductGridSkeleton } from "@/components/Skeletons";

export default function MenuLoading() {
  return (
    <div
      role="status"
      aria-label="Đang tải kệ rượu"
      className="container py-12 lg:py-16"
    >
      <div className="border-b border-rule pb-8">
        <div className="skeleton h-12 w-48" />
        <div className="skeleton mt-3 h-5 w-96 max-w-full" />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="well h-fit space-y-6 p-6">
          <div className="skeleton h-6 w-24" />
          <div className="space-y-2">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-11 w-full" />
          </div>
          <div className="space-y-3 border-t border-rule pt-5">
            <div className="skeleton h-4 w-24" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="skeleton h-4 w-28" />
                <div className="skeleton h-4 w-6" />
              </div>
            ))}
          </div>
        </aside>

        <div>
          <div className="pb-5">
            <div className="skeleton h-4 w-48" />
          </div>
          <ProductGridSkeleton
            count={6}
            cols="sm:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))]"
          />
        </div>
      </div>
    </div>
  );
}
