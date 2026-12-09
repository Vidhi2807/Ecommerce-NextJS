"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { AuthError, requireAuth } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import {
  hasDeliveredOrderForProduct,
  recalculateProductRating,
  serializeReview,
} from "@/lib/services/review.service";
import { reviewEditSchema, reviewSchema } from "@/lib/validations/review";
import Product from "@/models/Product";
import Review from "@/models/Review";
import type { ActionResult, ReviewDTO } from "@/types";

function revalidateProductReviewPaths(productId: string, slug?: string) {
  revalidatePath(`/products/${productId}`);
  if (slug) revalidatePath(`/products/${slug}`);
  revalidatePath("/products");
  revalidatePath("/");
}

export async function addReviewAction(input: unknown): Promise<ActionResult<ReviewDTO>> {
  try {
    const user = await requireAuth();

    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the review validation errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const { productId, rating, comment } = parsed.data;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return { success: false, error: "Invalid product ID." };
    }

    await connectToDatabase();
    const product = await Product.findById(productId).select("slug isActive").lean();
    if (!product || !product.isActive) {
      return { success: false, error: "Product not found." };
    }

    const isVerifiedBuyer = await hasDeliveredOrderForProduct(user.id, productId);
    if (!isVerifiedBuyer) {
      return {
        success: false,
        error: "Only customers with a delivered order for this product can write a review.",
      };
    }

    const existing = await Review.findOne({ product: productId, user: user.id }).lean();
    if (existing) {
      return {
        success: false,
        error: "You have already reviewed this product. You can edit your existing review.",
      };
    }

    const created = await Review.create({
      product: new mongoose.Types.ObjectId(productId),
      user: new mongoose.Types.ObjectId(user.id),
      rating,
      comment,
      verifiedPurchase: true,
    });

    await recalculateProductRating(productId);
    revalidateProductReviewPaths(productId, product.slug);

    const populated = await Review.findById(created._id).populate("user", "name image").lean();

    return {
      success: true,
      message: "Review published successfully.",
      data: serializeReview(populated as unknown as Record<string, unknown>),
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to submit review. Please try again." };
  }
}

export async function editReviewAction(input: unknown): Promise<ActionResult<ReviewDTO>> {
  try {
    const user = await requireAuth();

    const parsed = reviewEditSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the review validation errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const { reviewId, rating, comment } = parsed.data;
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return { success: false, error: "Invalid review ID." };
    }

    await connectToDatabase();
    const review = await Review.findById(reviewId);
    if (!review) {
      return { success: false, error: "Review not found." };
    }

    if (review.user.toString() !== user.id) {
      return { success: false, error: "You can only edit your own review." };
    }

    review.rating = rating;
    review.comment = comment;
    await review.save();

    const productId = review.product.toString();
    await recalculateProductRating(productId);
    const product = await Product.findById(productId).select("slug").lean();
    revalidateProductReviewPaths(productId, product?.slug);

    const populated = await Review.findById(review._id).populate("user", "name image").lean();
    return {
      success: true,
      message: "Review updated successfully.",
      data: serializeReview(populated as unknown as Record<string, unknown>),
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to update review." };
  }
}

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  try {
    const user = await requireAuth();
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return { success: false, error: "Invalid review ID." };
    }

    await connectToDatabase();
    const review = await Review.findById(reviewId);
    if (!review) {
      return { success: false, error: "Review not found." };
    }

    if (review.user.toString() !== user.id && user.role !== "ADMIN") {
      return { success: false, error: "You can only delete your own review." };
    }

    const productId = review.product.toString();
    await Review.findByIdAndDelete(review._id);
    await recalculateProductRating(productId);
    const product = await Product.findById(productId).select("slug").lean();
    revalidateProductReviewPaths(productId, product?.slug);

    return {
      success: true,
      message: "Review deleted successfully.",
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to delete review." };
  }
}
