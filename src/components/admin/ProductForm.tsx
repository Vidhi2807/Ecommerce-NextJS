"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Plus, Save, Trash2 } from "lucide-react";
import { createProductAction, updateProductAction } from "@/actions/product.actions";
import { useToast } from "@/components/ui/Toast";
import { productSchema, type ProductFormInput } from "@/lib/validations/product";
import type { ProductDTO } from "@/types";

export function ProductForm({ initialProduct }: { initialProduct?: ProductDTO }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [newImageUrl, setNewImageUrl] = useState("");

  const isEdit = Boolean(initialProduct);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput>({
    resolver: zodResolver(productSchema) as never,
    defaultValues: initialProduct
      ? {
          name: initialProduct.name,
          description: initialProduct.description,
          price: initialProduct.price,
          stock: initialProduct.stock,
          category: initialProduct.category,
          subCategory: initialProduct.subCategory,
          brand: initialProduct.brand,
          images: initialProduct.images,
          variants: initialProduct.variants,
          isActive: initialProduct.isActive,
          isFeatured: initialProduct.isFeatured,
        }
      : {
          name: "",
          description: "",
          price: 999,
          stock: 20,
          category: "",
          subCategory: "",
          brand: "",
          images: ["/images/products/aeropods-1.svg"],
          variants: [],
          isActive: true,
          isFeatured: false,
        },
  });

  const { fields: variantFields, append: appendVariant, remove: removeVariant } =
    useFieldArray({
      control,
      name: "variants",
    });

  const images = watch("images") || [];

  const handleAddImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setValue("images", [...images, trimmed], { shouldValidate: true });
    setNewImageUrl("");
  };

  const handleRemoveImage = (index: number) => {
    setValue(
      "images",
      images.filter((_, i) => i !== index),
      { shouldValidate: true }
    );
  };

  const onSubmit = async (data: ProductFormInput) => {
    setServerError(null);
    const res =
      isEdit && initialProduct
        ? await updateProductAction(initialProduct._id, data)
        : await createProductAction(data);

    if (!res.success) {
      setServerError(res.error || "Could not save product.");
      return;
    }

    showToast(
      isEdit ? "Product updated successfully." : "Product created successfully.",
      "success"
    );
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6"
    >
      {serverError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Product Name
          </label>
          <input
            type="text"
            {...register("name")}
            placeholder="e.g., AeroPods Pro ANC Earbuds"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Brand
          </label>
          <input
            type="text"
            {...register("brand")}
            placeholder="e.g., Veloce Audio"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {errors.brand && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.brand.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Price (₹)
            </label>
            <input
              type="number"
              step="0.01"
              {...register("price")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {errors.price && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.price.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Total Stock
            </label>
            <input
              type="number"
              {...register("stock")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {errors.stock && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.stock.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Category
          </label>
          <input
            type="text"
            {...register("category")}
            placeholder="e.g., Electronics"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {errors.category && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.category.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Subcategory
          </label>
          <input
            type="text"
            {...register("subCategory")}
            placeholder="e.g., Audio"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {errors.subCategory && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Description
          </label>
          <textarea
            rows={4}
            {...register("description")}
            placeholder="Detailed product specifications, materials, and highlights..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.description.message}
            </p>
          )}
        </div>
      </div>

      {/* Product Images */}
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Product Images (URLs or /images/products/*.svg)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="/images/products/aeropods-1.svg or https://..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddImage}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add Image
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2"
            >
              <img src={url} alt={`Product ${idx + 1}`} className="h-24 w-full rounded-lg object-cover" />
              <p className="mt-1 truncate text-[10px] text-slate-500">{url}</p>
              <button
                type="button"
                onClick={() => handleRemoveImage(idx)}
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700"
              >
                <Trash2 className="h-3 w-3" /> Remove
              </button>
            </div>
          ))}
        </div>
        {errors.images && (
          <p className="text-xs font-medium text-rose-600">{errors.images.message}</p>
        )}
      </div>

      {/* Variants */}
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Variants (Optional)
          </label>
          <button
            type="button"
            onClick={() => appendVariant({ label: "", stock: 10 })}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Add Variant
          </button>
        </div>

        {variantFields.map((field, index) => (
          <div key={field.id} className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              {...register(`variants.${index}.label`)}
              placeholder="e.g., Obsidian Black / M"
              className="flex-1 min-w-[180px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <input
              type="number"
              {...register(`variants.${index}.stock`)}
              placeholder="Stock"
              className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => removeVariant(index)}
              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
              aria-label="Remove variant"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Toggles */}
      <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-5">
        <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            {...register("isActive")}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Active (Visible on Storefront)
        </label>

        <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            {...register("isFeatured")}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Featured on Homepage
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors"
        >
          <Save className="h-4 w-4" />
          {isSubmitting ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
        </button>
      </div>
    </form>
  );
}
