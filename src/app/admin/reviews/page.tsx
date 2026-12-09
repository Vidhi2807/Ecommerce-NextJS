"use client";

import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function AdminReviewsPage() {
  const { showToast } = useToast();
  const reviews = useAdminDemoStore((s) => s.reviews);
  const deleteReview = useAdminDemoStore((s) => s.deleteReview);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Client Feedback
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Reviews ({reviews.length})
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link
                  href={`/products/${rev.productId}`}
                  className="text-xs font-bold uppercase tracking-wider text-[#FF623D] hover:underline"
                >
                  {rev.productName}
                </Link>
                <p className="mt-1 text-sm font-bold text-[#171717]">{rev.title}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  deleteReview(rev.id);
                  showToast("Review removed.", "info");
                }}
                aria-label="Delete review"
                className="rounded-full p-2 text-[#77736D] hover:bg-[#F7F5F0] hover:text-[#FF623D]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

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

            <p className="text-sm text-[#77736D]">{rev.comment}</p>
            <p className="text-xs font-medium text-[#171717]">
              {rev.authorName} • {rev.createdAt}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
