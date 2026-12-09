import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";
import { listAllCategoriesService } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await listAllCategoriesService();

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Taxonomy
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Manage Categories ({categories.length})
        </h1>
      </div>

      <AdminCategoriesClient initialCategories={categories} />
    </div>
  );
}
