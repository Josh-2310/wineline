import { ProductGridSkeleton } from "@/components/Skeletons";

export default function StoreHomeLoading() {
  return (
    <div role="status" aria-label="Đang tải trang chủ">
      <section className="border-b border-rule bg-paper-2">
        <div className="container flex min-h-[calc(94dvh-73px)] flex-col justify-end pb-16 pt-24">
          <div className="max-w-2xl space-y-4">
            <div className="skeleton h-14 w-4/5" />
            <div className="skeleton h-6 w-2/3" />
            <div className="pt-4">
              <div className="skeleton h-12 w-40 rounded-pill" />
            </div>
          </div>
        </div>
      </section>

      <section className="pb-[var(--section-gap)] pt-[var(--section-gap-s)]">
        <div className="container">
          <div className="mb-12 flex items-end justify-between gap-4">
            <div className="skeleton h-10 w-64" />
            <div className="skeleton h-5 w-36" />
          </div>
          <ProductGridSkeleton count={4} />
        </div>
      </section>
    </div>
  );
}
