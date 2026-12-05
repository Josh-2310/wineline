export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="well flex flex-col p-5">
      <div className="skeleton aspect-square w-full" />
      <div className="mt-5 flex flex-1 flex-col">
        <div className="skeleton h-6 w-4/5" />
        <div className="skeleton mt-2.5 h-4 w-3/5" />
        <div className="skeleton mt-2 h-3.5 w-28" />
        <div className="mt-auto border-t border-rule pt-4">
          <div className="skeleton h-7 w-32" />
          <div className="mt-4 flex gap-3">
            <div className="skeleton h-11 flex-1 rounded-pill" />
            <div className="skeleton h-11 w-20 rounded-pill" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 4,
  cols = "sm:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(4,minmax(0,1fr))]",
}: {
  count?: number;
  cols?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Đang tải danh sách sản phẩm"
      className={`grid gap-8 ${cols}`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
