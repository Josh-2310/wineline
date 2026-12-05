export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col border border-stone-200 bg-white"
    >
      <div className="skeleton aspect-square w-full border-b border-stone-200/70" />
      <div className="flex flex-1 flex-col bg-[#f8f8f8] p-4">
        <div className="flex justify-between gap-2">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-3 w-14" />
        </div>
        <div className="skeleton mt-2.5 h-4 w-4/5" />
        <div className="skeleton mt-1.5 h-4 w-3/5" />
        <div className="skeleton mt-2 h-3 w-28" />
        <div className="mt-auto pt-4">
          <div className="skeleton h-5 w-28" />
          <div className="mt-3 flex gap-2">
            <div className="skeleton h-8 flex-1" />
            <div className="skeleton h-8 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 4,
  cols = "sm:grid-cols-2 lg:grid-cols-4",
}: {
  count?: number;
  cols?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Đang tải danh sách sản phẩm"
      className={`grid gap-5 ${cols}`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
