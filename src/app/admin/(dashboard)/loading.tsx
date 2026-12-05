export default function AdminDashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Đang tải dữ liệu quản trị"
      className="space-y-8"
    >
      <div className="space-y-2 border-b border-rule pb-6">
        <div className="skeleton h-9 w-52" />
        <div className="skeleton h-4 w-80 max-w-full" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="well space-y-3 p-6">
            <div className="skeleton h-3.5 w-32" />
            <div className="skeleton h-8 w-28" />
          </div>
        ))}
      </div>

      <div className="well p-6">
        <div className="skeleton mb-5 h-6 w-44" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-11 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
