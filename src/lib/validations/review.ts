import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  rating: z.coerce
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1500, "Review comment cannot exceed 1500 characters"),
});

export const reviewEditSchema = z.object({
  reviewId: z.string().trim().min(1, "Review ID is required"),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1500, "Review comment cannot exceed 1500 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
export type ReviewEditInput = z.infer<typeof reviewEditSchema>;
