export default function AccountLoading() {
  return (
    <div
      role="status"
      aria-label="Đang tải tài khoản"
      className="container py-12 lg:py-16"
    >
      <div className="border-b border-rule pb-8">
        <div className="skeleton h-10 w-56" />
        <div className="skeleton mt-3 h-5 w-80 max-w-full" />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="well space-y-3 p-6">
              <div className="skeleton h-6 w-40" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-3/4" />
            </div>
            <div className="well space-y-3 p-6">
              <div className="skeleton h-6 w-36" />
              <div className="skeleton h-4 w-full" />
            </div>
          </div>

          <div className="well space-y-4 p-6">
            <div className="skeleton h-6 w-48" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2 border-t border-rule pt-4">
                <div className="flex justify-between">
                  <div className="skeleton h-4 w-32" />
                  <div className="skeleton h-4 w-24" />
                </div>
                <div className="skeleton h-3.5 w-3/5" />
              </div>
            ))}
          </div>
        </div>

        <div className="well h-fit space-y-4 p-6 lg:col-span-4">
          <div className="skeleton h-6 w-36" />
          <div className="skeleton h-11 w-full" />
          <div className="skeleton h-11 w-full" />
          <div className="skeleton h-11 w-full rounded-pill" />
        </div>
      </div>
    </div>
  );
}
