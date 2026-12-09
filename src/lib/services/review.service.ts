import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";
import type { ReviewDTO } from "@/types";

export function serializeReview(doc: Record<string, unknown>): ReviewDTO {
  const rawUser = (doc.user as Record<string, unknown>) || {};
  return {
    _id: String(doc._id),
    product: String(doc.product),
    user: {
      _id: String(rawUser._id ?? ""),
      name: String(rawUser.name ?? "Customer"),
      image: rawUser.image ? String(rawUser.image) : undefined,
    },
    rating: Number(doc.rating ?? 0),
    comment: String(doc.comment ?? ""),
    verifiedPurchase: Boolean(doc.verifiedPurchase ?? true),
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : new Date().toISOString(),
  };
}

export async function recalculateProductRating(productId: string) {
  await connectToDatabase();
  const objectId = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate([
    { $match: { product: objectId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats.length > 0 ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const numReviews = stats.length > 0 ? Number(stats[0].numReviews) : 0;

  await Product.findByIdAndUpdate(productId, {
    $set: {
      rating: avgRating,
      numReviews,
    },
  });

  return { rating: avgRating, numReviews };
}

export async function hasDeliveredOrderForProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }

  await connectToDatabase();
  const order = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
  return Boolean(order);
}

export async function getProductReviewsService(
  productId: string,
  currentUserId?: string
): Promise<{
  reviews: ReviewDTO[];
  canReview: boolean;
  userReview: ReviewDTO | null;
}> {
  if (!isDatabaseConfigured() || !mongoose.Types.ObjectId.isValid(productId)) {
    return { reviews: [], canReview: false, userReview: null };
  }

  await connectToDatabase();
  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  const reviews = docs.map((d) => serializeReview(d as unknown as Record<string, unknown>));

  if (!currentUserId) {
    return { reviews, canReview: false, userReview: null };
  }

  const userReview = reviews.find((r) => r.user._id === currentUserId) ?? null;
  const isVerifiedBuyer = await hasDeliveredOrderForProduct(currentUserId, productId);

  return {
    reviews,
    canReview: isVerifiedBuyer && !userReview,
    userReview,
  };
}
