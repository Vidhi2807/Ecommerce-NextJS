import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AuthError, requireAdmin } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let adminUser;
  try {
    adminUser = await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError && error.status === 403) {
      redirect("/");
    }
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div className="min-h-screen bg-white text-[#171717]">
      <AdminSidebar adminName={adminUser.name} adminEmail={adminUser.email} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
