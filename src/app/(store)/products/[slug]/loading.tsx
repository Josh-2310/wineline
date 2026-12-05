import { ProductGridSkeleton } from "@/components/Skeletons";

export default function ProductDetailLoading() {
  return (
    <div
      role="status"
      aria-label="Đang tải chi tiết sản phẩm"
      className="container py-12 lg:py-16"
    >
      <div className="skeleton h-4 w-56" />

      <div className="mt-8 grid gap-10 md:grid-cols-[repeat(2,minmax(0,1fr))] lg:gap-16">
        <div className="well p-6">
          <div className="skeleton aspect-[4/5] w-full" />
        </div>

        <div className="space-y-4">
          <div className="skeleton h-12 w-4/5" />
          <div className="skeleton h-5 w-40" />
          <div className="skeleton h-10 w-44" />

          <div className="mt-8 grid grid-cols-3 gap-6 border-y border-rule py-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="skeleton h-3.5 w-16" />
                <div className="skeleton h-5 w-20" />
              </div>
            ))}
          </div>

          <div className="mt-8 flex gap-4 pt-2">
            <div className="skeleton h-12 w-32 rounded-pill" />
            <div className="skeleton h-12 w-48 rounded-pill" />
          </div>
        </div>
      </div>

      <div className="mt-20 border-t border-rule pt-14">
        <div className="skeleton mb-8 h-9 w-52" />
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}
