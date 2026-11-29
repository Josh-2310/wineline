import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { getAdminUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_240px]">
        {/* Thông tin quản trị hiển thị bên trái */}
        <main className="min-w-0 order-2 lg:order-1">{children}</main>

        {/* Các tab điều hướng dạng cột ở bên phải */}
        <aside className="order-1 lg:order-2">
          <div className="lg:sticky lg:top-6">
            <AdminNav adminEmail={admin.email} />
          </div>
        </aside>
      </div>
    </div>
  );
}
