export default function AdminDashboardLoading() {
  return (
    <div role="status" aria-label="Đang tải dữ liệu quản trị" className="space-y-6">
      <div className="space-y-2">
        <div className="skeleton h-7 w-52" />
        <div className="skeleton h-4 w-80 max-w-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2.5 border border-stone-200 bg-white p-5">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-7 w-28" />
          </div>
        ))}
      </div>

      <div className="border border-stone-200 bg-white p-5">
        <div className="skeleton mb-4 h-5 w-40" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-11 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
