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
          originalPrice: initialProduct.originalPrice,
          stock: initialProduct.stock,
          category: initialProduct.category,
          subCategory: initialProduct.subCategory,
          brand: initialProduct.brand,
          images: initialProduct.images,
          variants: initialProduct.variants,
          specs: initialProduct.specs,
          isActive: initialProduct.isActive,
          isFeatured: initialProduct.isFeatured,
          isNewArrival: initialProduct.isNewArrival,
          isBestSeller: initialProduct.isBestSeller,
        }
      : {
          name: "",
          description: "",
          price: 2999,
          originalPrice: 3999,
          stock: 20,
          category: "Fashion",
          subCategory: "Outerwear",
          brand: "Atelier Nord",
          images: [
            "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=85",
          ],
          variants: [],
          specs: [],
          isActive: true,
          isFeatured: false,
          isNewArrival: true,
          isBestSeller: false,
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
      className="rounded-3xl border border-[#E9E7E1] bg-white p-6 sm:p-8 space-y-6"
    >
      {serverError && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF623D]/40 bg-[#FF623D]/10 px-4 py-3 text-sm text-[#171717]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF623D]" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Product Name
          </label>
          <input
            type="text"
            {...register("name")}
            placeholder="e.g., Atelier Double-Faced Wool Overcoat"
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Brand
          </label>
          <input
            type="text"
            {...register("brand")}
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
          {errors.brand && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.brand.message}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Price (₹)
            </label>
            <input
              type="number"
              step="0.01"
              {...register("price")}
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-3 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            {errors.price && (
              <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.price.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              MRP (₹)
            </label>
            <input
              type="number"
              step="0.01"
              {...register("originalPrice")}
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-3 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Stock
            </label>
            <input
              type="number"
              {...register("stock")}
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-3 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            {errors.stock && (
              <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.stock.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Category
          </label>
          <select
            {...register("category")}
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm font-semibold focus:border-[#171717] focus:bg-white focus:outline-none"
          >
            <option value="Fashion">Fashion</option>
            <option value="Electronics">Electronics</option>
            <option value="Accessories">Accessories</option>
            <option value="Home & Living">Home &amp; Living</option>
            <option value="Beauty">Beauty</option>
            <option value="Lifestyle">Lifestyle</option>
          </select>
          {errors.category && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.category.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Subcategory
          </label>
          <input
            type="text"
            {...register("subCategory")}
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
          {errors.subCategory && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Description
          </label>
          <textarea
            rows={4}
            {...register("description")}
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">
              {errors.description.message}
            </p>
          )}
        </div>
      </div>

      {/* Product Images */}
      <div className="space-y-3 border-t border-[#E9E7E1] pt-5">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
          Product Images
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full sm:flex-1 rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddImage}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#171717] px-5 py-2.5 sm:py-2 text-xs font-bold text-white hover:bg-[#FF623D]"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0] p-2"
            >
              <img src={url} alt={`Product ${idx + 1}`} className="h-24 w-full rounded-xl object-cover" />
              <button
                type="button"
                onClick={() => handleRemoveImage(idx)}
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#FF623D]"
              >
                <Trash2 className="h-3 w-3" /> Remove
              </button>
            </div>
          ))}
        </div>
        {errors.images && (
          <p className="text-xs font-medium text-[#FF623D]">{errors.images.message}</p>
        )}
      </div>

      {/* Variants */}
      <div className="space-y-3 border-t border-[#E9E7E1] pt-5">
        <div className="flex items-center justify-between">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Variants (Optional)
          </label>
          <button
            type="button"
            onClick={() => appendVariant({ label: "", colorHex: "", stock: 10 })}
            className="inline-flex items-center gap-1 rounded-full border border-[#E9E7E1] px-3.5 py-1.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Variant
          </button>
        </div>

        {variantFields.map((field, index) => (
          <div key={field.id} className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              {...register(`variants.${index}.label`)}
              placeholder="e.g., Oatmeal / M"
              className="flex-1 min-w-[160px] rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-3.5 py-2 text-sm focus:border-[#171717] focus:outline-none"
            />
            <input
              type="text"
              {...register(`variants.${index}.colorHex`)}
              placeholder="#DDD6C7"
              className="w-28 rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-3.5 py-2 text-sm focus:border-[#171717] focus:outline-none"
            />
            <input
              type="number"
              {...register(`variants.${index}.stock`)}
              placeholder="Stock"
              className="w-24 rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-3.5 py-2 text-sm focus:border-[#171717] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => removeVariant(index)}
              className="rounded-full p-2 text-[#FF623D] hover:bg-[#F7F5F0]"
              aria-label="Remove variant"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Flags */}
      <div className="flex flex-wrap gap-6 border-t border-[#E9E7E1] pt-5 text-xs font-bold text-[#171717]">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" {...register("isActive")} className="accent-[#FF623D]" />
          Active on Storefront
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" {...register("isFeatured")} className="accent-[#FF623D]" />
          Featured (Trending)
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" {...register("isNewArrival")} className="accent-[#FF623D]" />
          New Arrival
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" {...register("isBestSeller")} className="accent-[#FF623D]" />
          Best Seller
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-[#E9E7E1] pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-[#E9E7E1] px-6 py-2.5 text-xs font-bold text-[#77736D]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] disabled:opacity-50 transition-colors"
        >
          <Save className="h-4 w-4" />
          {isSubmitting ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
        </button>
      </div>
    </form>
  );
}
