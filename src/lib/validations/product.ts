import { z } from "zod";

export const productVariantSchema = z.object({
  label: z.string().trim().min(1, "Variant label is required").max(80),
  colorHex: z.string().trim().max(20).optional().default(""),
  stock: z.coerce.number().int().min(0, "Variant stock cannot be negative"),
});

export const productSpecSchema = z.object({
  label: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(160),
});

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Product name must be at least 3 characters")
    .max(200, "Product name cannot exceed 200 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(4000, "Description cannot exceed 4000 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  originalPrice: z.coerce.number().min(0).optional(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").max(80),
  subCategory: z.string().trim().min(2, "Subcategory is required").max(80),
  brand: z.string().trim().min(2, "Brand is required").max(80),
  images: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Image URL cannot be empty")
        .refine(
          (val) =>
            val.startsWith("/") ||
            val.startsWith("https://") ||
            val.startsWith("http://"),
          "Image must be a valid relative path or URL"
        )
    )
    .min(1, "At least one product image is required"),
  variants: z.array(productVariantSchema).optional().default([]),
  specs: z.array(productSpecSchema).optional().default([]),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
});

export const productUpdateSchema = productSchema.partial();

export type ProductFormInput = z.infer<typeof productSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
