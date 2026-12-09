"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Edit3, MessageSquare, Star, Trash2 } from "lucide-react";
import {
  addReviewAction,
  deleteReviewAction,
  editReviewAction,
} from "@/actions/review.actions";
import { useToast } from "@/components/ui/Toast";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review";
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema) as never,
    defaultValues: {
      productId,
      rating: 5,
      comment: "",
    },
  });

  const currentRating = watch("rating");

  const onSubmitReview = async (data: ReviewInput) => {
    const res = await addReviewAction(data);
    if (!res.success || !res.data) {
      showToast(res.error || "Could not submit review.", "error");
      return;
    }

    setReviews((prev) => [res.data!, ...prev]);
    setHasReviewed(true);
    reset({ productId, rating: 5, comment: "" });
    showToast("Verified review published.", "success");
    router.refresh();
  };

  const handleSaveEdit = async (reviewId: string) => {
    setBusy(true);
    const res = await editReviewAction({
      reviewId,
      rating: editRating,
      comment: editComment,
    });
    setBusy(false);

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
    setBusy(true);
    const res = await deleteReviewAction(reviewId);
    setBusy(false);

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
    <section className="border-t border-[#E9E7E1] pt-14 space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            Client Impressions
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#171717] sm:text-3xl">
            Verified Reviews ({reviews.length})
          </h2>
        </div>
        {!canReview && !hasReviewed && (
          <p className="text-xs font-medium text-[#77736D]">
            Only customers with a delivered order containing this piece can submit a review.
          </p>
        )}
      </div>

      {canReview && !hasReviewed && (
        <form
          onSubmit={handleSubmit(onSubmitReview)}
          className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#171717]">Write a Verified Review</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F5F0] px-3 py-1 text-[11px] font-bold text-[#171717]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#FF623D]" /> Verified Purchase
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setValue("rating", value, { shouldValidate: true })}
                  aria-label={`Rate ${value} stars`}
                >
                  <Star
                    className={`h-6 w-6 ${
                      value <= currentRating
                        ? "fill-[#FF623D] text-[#FF623D]"
                        : "fill-[#E9E7E1] text-[#E9E7E1]"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <textarea
              rows={3}
              {...register("comment")}
              placeholder="Share what stood out about the material, finish, or daily use..."
              className="w-full rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0] p-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            {errors.comment && (
              <p className="mt-1 text-xs font-medium text-[#FF623D]">
                {errors.comment.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-full bg-[#171717] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? "Publishing..." : "Publish Review"}
          </button>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E9E7E1] bg-white p-10 text-center">
          <MessageSquare className="mx-auto h-7 w-7 text-[#77736D]" />
          <p className="mt-3 text-sm font-bold text-[#171717]">No verified reviews yet</p>
          <p className="mt-1 text-xs text-[#77736D]">
            Verified buyers can share their impression once their order is delivered.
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
                className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#171717]">
                        {rev.user.name}
                      </span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F5F0] px-2.5 py-0.5 text-[10px] font-bold text-[#171717]">
                          <CheckCircle2 className="h-3 w-3 text-[#FF623D]" /> Verified
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#77736D]">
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
                        onClick={() => {
                          setEditingId(rev._id);
                          setEditRating(rev.rating);
                          setEditComment(rev.comment);
                        }}
                        className="rounded-full p-1.5 text-[#77736D] hover:bg-[#F7F5F0] hover:text-[#171717]"
                        aria-label="Edit review"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(rev._id)}
                        className="rounded-full p-1.5 text-[#77736D] hover:bg-[#F7F5F0] hover:text-[#FF623D]"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setEditRating(value)}
                        >
                          <Star
                            className={`h-5 w-5 ${
                              value <= editRating
                                ? "fill-[#FF623D] text-[#FF623D]"
                                : "fill-[#E9E7E1] text-[#E9E7E1]"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] p-3 text-sm focus:border-[#171717] focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSaveEdit(rev._id)}
                        className="rounded-full bg-[#171717] px-4 py-1.5 text-xs font-bold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-[#E9E7E1] px-4 py-1.5 text-xs font-bold text-[#77736D]"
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
                          className={`h-3.5 w-3.5 ${
                            s <= rev.rating
                              ? "fill-[#FF623D] text-[#FF623D]"
                              : "fill-[#E9E7E1] text-[#E9E7E1]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-[#171717]">{rev.comment}</p>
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
