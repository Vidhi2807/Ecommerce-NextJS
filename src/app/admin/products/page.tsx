"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { LUXORA_CATEGORIES } from "@/data/categories";
import type { LuxoraProduct } from "@/data/products";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

interface ModalFormState {
  name: string;
  brand: string;
  category: LuxoraProduct["category"];
  subCategory: string;
  price: number;
  originalPrice: number;
  stock: number;
  image: string;
  description: string;
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
}

const DEFAULT_FORM: ModalFormState = {
  name: "",
  brand: "Atelier Nord",
  category: "Fashion",
  subCategory: "Outerwear",
  price: 4999,
  originalPrice: 6499,
  stock: 15,
  image:
    "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=85",
  description: "",
  isActive: true,
  isFeatured: false,
  isNewArrival: true,
};

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const products = useAdminDemoStore((s) => s.products);
  const addProduct = useAdminDemoStore((s) => s.addProduct);
  const updateProduct = useAdminDemoStore((s) => s.updateProduct);
  const deleteProduct = useAdminDemoStore((s) => s.deleteProduct);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const [modalMode, setModalMode] = useState<"ADD" | "EDIT" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ModalFormState>(DEFAULT_FORM);
  const [deleteTarget, setDeleteTarget] = useState<LuxoraProduct | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "ALL" && p.category !== categoryFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, search, categoryFilter]);

  const openAddModal = () => {
    setForm(DEFAULT_FORM);
    setEditingId(null);
    setModalMode("ADD");
  };

  const openEditModal = (product: LuxoraProduct) => {
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      subCategory: product.subCategory,
      price: product.price,
      originalPrice: product.originalPrice,
      stock: product.stock,
      image: product.images[0] || DEFAULT_FORM.image,
      description: product.description,
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      isNewArrival: product.isNewArrival,
    });
    setEditingId(product.id);
    setModalMode("EDIT");
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (modalMode === "ADD") {
      addProduct({
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        subCategory: form.subCategory.trim() || "Signature",
        price: Number(form.price),
        originalPrice: Math.max(Number(form.originalPrice), Number(form.price)),
        stock: Math.max(0, Number(form.stock)),
        images: [form.image.trim() || DEFAULT_FORM.image],
        description:
          form.description.trim() ||
          "Crafted for everyday luxury with refined minimalist proportions.",
        variants: [{ label: "Standard Edition", stock: Number(form.stock) }],
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        isNewArrival: form.isNewArrival,
        specs: [{ label: "Origin", value: "LUXORA Studio" }],
      });
      showToast(`"${form.name}" added to catalog.`, "success");
    } else if (modalMode === "EDIT" && editingId) {
      updateProduct(editingId, {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        subCategory: form.subCategory.trim(),
        price: Number(form.price),
        originalPrice: Math.max(Number(form.originalPrice), Number(form.price)),
        stock: Math.max(0, Number(form.stock)),
        images: [form.image.trim() || DEFAULT_FORM.image],
        description: form.description.trim(),
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        isNewArrival: form.isNewArrival,
      });
      showToast(`"${form.name}" updated.`, "success");
    }
    setModalMode(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.id);
    showToast(`Deleted "${deleteTarget.name}".`, "info");
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#E9E7E1] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            Catalog Studio
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
            Products ({filtered.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#171717] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product or brand..."
            className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-2.5 pl-10 pr-4 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-full border border-[#E9E7E1] bg-white px-4 py-2.5 text-xs font-bold text-[#171717] focus:border-[#171717] focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          {LUXORA_CATEGORIES.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E9E7E1] bg-[#F7F5F0] text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E7E1]">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-[#F7F5F0]/50">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-11 w-11 rounded-xl object-cover bg-[#F7F5F0] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#171717] max-w-xs">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#77736D]">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#77736D]">
                    <span className="font-semibold text-[#171717]">{product.category}</span>
                    <span className="block">{product.subCategory}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-bold text-[#171717]">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="block text-[11px] text-[#77736D] line-through">
                      {formatCurrency(product.originalPrice)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        product.stock === 0
                          ? "bg-[#171717] text-white"
                          : product.stock <= 10
                          ? "bg-[#FF623D]/15 text-[#FF623D]"
                          : "bg-[#F7F5F0] text-[#171717]"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        product.isActive
                          ? "bg-[#171717] text-white"
                          : "bg-[#E9E7E1] text-[#77736D]"
                      }`}
                    >
                      {product.isActive ? "Active" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E9E7E1] px-3 py-1.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E9E7E1] px-3 py-1.5 text-xs font-bold text-[#77736D] hover:border-[#FF623D] hover:text-[#FF623D]"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalMode(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onSubmit={handleSave}
              className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#E9E7E1] bg-white p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E9E7E1] pb-4">
                <h2 className="text-xl font-extrabold text-[#171717]">
                  {modalMode === "ADD" ? "Add New Piece" : "Edit Product"}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-full p-1.5 text-[#77736D] hover:bg-[#F7F5F0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Product Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Brand
                  </label>
                  <input
                    required
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as LuxoraProduct["category"],
                      })
                    }
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  >
                    {LUXORA_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Sale Price (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Original Price (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm({ ...form, originalPrice: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Stock
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Subcategory
                  </label>
                  <input
                    type="text"
                    value={form.subCategory}
                    onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase text-[#77736D]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold text-[#171717]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="accent-[#FF623D]"
                  />
                  Active
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="accent-[#FF623D]"
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) =>
                      setForm({ ...form, isNewArrival: e.target.checked })
                    }
                    className="accent-[#FF623D]"
                  />
                  New Arrival
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E9E7E1] pt-4">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-full border border-[#E9E7E1] px-5 py-2.5 text-xs font-bold text-[#77736D]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#171717] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D]"
                >
                  {modalMode === "ADD" ? "Create Product" : "Save Changes"}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteTarget(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-md rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4"
            >
              <h3 className="text-lg font-extrabold text-[#171717]">
                Delete &ldquo;{deleteTarget.name}&rdquo;?
              </h3>
              <p className="text-sm text-[#77736D]">
                This removes the product from the local catalog state. You can restore all sample data anytime from Admin Settings.
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-full border border-[#E9E7E1] px-5 py-2 text-xs font-bold text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="rounded-full bg-[#FF623D] px-5 py-2 text-xs font-bold text-white hover:bg-[#171717]"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
