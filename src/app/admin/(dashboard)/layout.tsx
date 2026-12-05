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
    <div className="min-h-screen bg-paper text-ink">
      <div className="container grid gap-8 py-10 lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside>
          <div className="lg:sticky lg:top-8">
            <AdminNav adminEmail={admin.email} />
          </div>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
