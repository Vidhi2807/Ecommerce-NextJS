"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Edit3, MessageSquare, Star, Trash2 } from "lucide-react";
import {
  addReviewAction,
  deleteReviewAction,
  editReviewAction,
} from "@/actions/review.actions";
import { useToast } from "@/components/ui/Toast";
import type { ReviewDTO } from "@/types";

interface ProductReviewsSectionProps {
  productId: string;
  initialReviews: ReviewDTO[];
  canReview: boolean;
  currentUserId?: string;
}

export function ProductReviewsSection({
  productId,
  initialReviews,
  canReview,
  currentUserId,
}: ProductReviewsSectionProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);
  const [hasReviewed, setHasReviewed] = useState(
    Boolean(currentUserId && initialReviews.some((r) => r.user._id === currentUserId))
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await addReviewAction({ productId, rating, comment });
    setSubmitting(false);

    if (!res.success || !res.data) {
      showToast(res.error || "Could not submit review.", "error");
      return;
    }

    setReviews((prev) => [res.data!, ...prev]);
    setHasReviewed(true);
    setComment("");
    setRating(5);
    showToast("Thank you! Your verified review has been published.", "success");
    router.refresh();
  };

  const handleStartEdit = (rev: ReviewDTO) => {
    setEditingId(rev._id);
    setEditRating(rev.rating);
    setEditComment(rev.comment);
  };

  const handleSaveEdit = async (reviewId: string) => {
    setSubmitting(true);
    const res = await editReviewAction({
      reviewId,
      rating: editRating,
      comment: editComment,
    });
    setSubmitting(false);

    if (!res.success || !res.data) {
      showToast(res.error || "Failed to update review.", "error");
      return;
    }

    setReviews((prev) => prev.map((r) => (r._id === reviewId ? res.data! : r)));
    setEditingId(null);
    showToast("Review updated.", "success");
    router.refresh();
  };

  const handleDelete = async (reviewId: string) => {
    setSubmitting(true);
    const res = await deleteReviewAction(reviewId);
    setSubmitting(false);

    if (!res.success) {
      showToast(res.error || "Failed to delete review.", "error");
      return;
    }

    setReviews((prev) => prev.filter((r) => r._id !== reviewId));
    setHasReviewed(false);
    showToast("Review deleted.", "info");
    router.refresh();
  };

  return (
    <section className="space-y-8 border-t border-slate-200 pt-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Customer Feedback
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
            Verified Reviews ({reviews.length})
          </h2>
        </div>
        {!canReview && !hasReviewed && (
          <p className="text-xs font-medium text-slate-500">
            Only customers with a delivered order for this item can submit a review.
          </p>
        )}
      </div>

      {/* Review Submission Form for eligible verified buyers */}
      {canReview && !hasReviewed && (
        <form
          onSubmit={handleAddReview}
          className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Write a Verified Review</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified Purchase
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Your Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className="p-1 transition-transform hover:scale-110"
                  aria-label={`Rate ${value} stars`}
                >
                  <Star
                    className={`h-6 w-6 ${
                      value <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "fill-slate-100 text-slate-300"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-slate-700">
                {rating} / 5
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Your Review
            </label>
            <textarea
              required
              minLength={5}
              maxLength={1500}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what you liked about quality, fit, or performance..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-50 transition-colors"
          >
            {submitting ? "Publishing..." : "Publish Review"}
          </button>
        </form>
      )}

      {/* Review List */}
      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <MessageSquare className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-800">No reviews yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Be the first verified buyer to review this product after delivery.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => {
            const isOwner = Boolean(currentUserId && rev.user._id === currentUserId);
            const isEditing = editingId === rev._id;

            return (
              <div
                key={rev._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {rev.user.name}
                      </span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="h-3 w-3" /> Verified Purchase
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  {isOwner && !isEditing && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(rev)}
                        aria-label="Edit review"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDelete(rev._id)}
                        aria-label="Delete review"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setEditRating(value)}
                          className="p-0.5"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              value <= editRating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-slate-100 text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSaveEdit(rev._id)}
                        className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "fill-slate-100 text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">{rev.comment}</p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
