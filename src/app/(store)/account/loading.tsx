export default function AccountLoading() {
  return (
    <div
      role="status"
      aria-label="Đang tải tài khoản"
      className="mx-auto max-w-5xl px-4 py-10 sm:px-6"
    >
      <div className="skeleton h-7 w-48" />
      <div className="skeleton mt-2 h-4 w-72" />

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 border border-stone-200 bg-white p-6">
          <div className="skeleton h-5 w-36" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-16 w-full" />
        </div>

        <div className="space-y-4 border border-stone-200 bg-white p-6 lg:col-span-2">
          <div className="skeleton h-5 w-44" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2 border border-stone-200 p-4">
              <div className="flex justify-between">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-4 w-24" />
              </div>
              <div className="skeleton h-3.5 w-3/5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
