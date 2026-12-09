"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/actions/category.actions";
import { SafeImage } from "@/components/ui/SafeImage";
import { useToast } from "@/components/ui/Toast";

interface CategoryRow {
  _id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  image: string;
  subCategories: string[];
  isActive: boolean;
}

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85"
  );
  const [subCategoriesText, setSubCategoriesText] = useState("");
  const [busy, setBusy] = useState(false);

  const [editingCat, setEditingCat] = useState<CategoryRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editTagline, setEditTagline] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editSubCategoriesText, setEditSubCategoriesText] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editBusy, setEditBusy] = useState(false);

  const openEditModal = (cat: CategoryRow) => {
    setEditingCat(cat);
    setEditName(cat.name);
    setEditTagline(cat.tagline);
    setEditImage(cat.image);
    setEditSubCategoriesText(cat.subCategories.join(", "));
    setEditDescription(cat.description);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    setEditBusy(true);
    const subCategories = editSubCategoriesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateCategoryAction(editingCat._id, {
      name: editName,
      tagline: editTagline,
      image: editImage,
      subCategories,
      description: editDescription,
    });
    setEditBusy(false);

    if (!res.success) {
      showToast(res.error || "Failed to update category.", "error");
      return;
    }

    showToast(`Updated "${editName}".`, "success");
    setEditingCat(null);
    router.refresh();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const subCategories = subCategoriesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await createCategoryAction({
      name,
      tagline,
      description,
      image,
      subCategories,
      isActive: true,
    });
    setBusy(false);

    if (!res.success) {
      showToast(res.error || "Could not create category.", "error");
      return;
    }

    setName("");
    setTagline("");
    setDescription("");
    setSubCategoriesText("");
    showToast("Category saved to MongoDB.", "success");
    router.refresh();
  };

  const handleToggleActive = async (cat: CategoryRow) => {
    const res = await updateCategoryAction(cat._id, { isActive: !cat.isActive });
    if (!res.success) {
      showToast(res.error || "Failed to update category.", "error");
      return;
    }
    showToast(
      cat.isActive ? `"${cat.name}" hidden from storefront.` : `"${cat.name}" activated.`,
      "info"
    );
    router.refresh();
  };

  const handleDelete = async (cat: CategoryRow) => {
    const confirmed = window.confirm(`Delete category "${cat.name}"?`);
    if (!confirmed) return;
    const res = await deleteCategoryAction(cat._id);
    if (!res.success) {
      showToast(res.error || "Failed to delete category.", "error");
      return;
    }
    showToast(`Deleted "${cat.name}".`, "info");
    router.refresh();
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Add Category Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4 lg:col-span-5 self-start"
      >
        <h2 className="text-base font-extrabold text-[#171717]">Add Category</h2>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
            Category Name
          </label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Stationery"
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
            Tagline
          </label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Short editorial subtitle"
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
            Image URL
          </label>
          <input
            required
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
            Subcategories (comma-separated)
          </label>
          <input
            type="text"
            value={subCategoriesText}
            onChange={(e) => setSubCategoriesText(e.target.value)}
            placeholder="Notebooks, Pens, Desk Trays"
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {busy ? "Saving..." : "Create Category"}
        </button>
      </form>

      {/* Categories List */}
      <div className="space-y-4 lg:col-span-7">
        {initialCategories.map((cat) => (
          <div
            key={cat._id}
            className="flex flex-col gap-4 rounded-2xl border border-[#E9E7E1] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F7F5F0]">
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#171717]">{cat.name}</p>
                <p className="truncate text-xs text-[#77736D]">{cat.tagline || cat.slug}</p>
                {cat.subCategories.length > 0 && (
                  <p className="mt-1 truncate text-[11px] text-[#77736D]">
                    {cat.subCategories.join(" • ")}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleToggleActive(cat)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                  cat.isActive
                    ? "bg-[#171717] text-white"
                    : "bg-[#E9E7E1] text-[#77736D]"
                }`}
              >
                {cat.isActive ? "Active" : "Hidden"}
              </button>
              <button
                type="button"
                onClick={() => openEditModal(cat)}
                className="inline-flex items-center gap-1 rounded-full border border-[#E9E7E1] px-3 py-1.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
                aria-label={`Edit ${cat.name}`}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                className="rounded-full p-2 text-[#77736D] hover:bg-[#F7F5F0] hover:text-[#FF623D]"
                aria-label={`Delete ${cat.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E9E7E1] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E9E7E1] pb-3">
              <h3 className="text-base font-extrabold text-[#171717]">
                Edit Category
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                aria-label="Close edit category"
                className="rounded-full p-1.5 text-[#77736D] hover:bg-[#F7F5F0] hover:text-[#171717]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                  Category Name
                </label>
                <input
                  required
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                  Tagline
                </label>
                <input
                  type="text"
                  value={editTagline}
                  onChange={(e) => setEditTagline(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                  Image URL
                </label>
                <input
                  required
                  type="text"
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                  Subcategories (comma-separated)
                </label>
                <input
                  type="text"
                  value={editSubCategoriesText}
                  onChange={(e) => setEditSubCategoriesText(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="rounded-full border border-[#E9E7E1] px-5 py-2.5 text-xs font-bold text-[#77736D] hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editBusy}
                  className="rounded-full bg-[#171717] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] disabled:opacity-50"
                >
                  {editBusy ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
