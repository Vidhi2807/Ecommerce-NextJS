import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  tagline: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().max(600).optional().default(""),
  image: z
    .string()
    .trim()
    .min(1, "Category image URL is required")
    .refine(
      (val) => val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
      "Image must be a valid path or URL"
    ),
  subCategories: z.array(z.string().trim().min(1)).optional().default([]),
  isActive: z.boolean().default(true),
});

export type CategoryFormInput = z.infer<typeof categorySchema>;
