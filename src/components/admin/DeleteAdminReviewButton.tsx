"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteReviewAction } from "@/actions/review.actions";
import { useToast } from "@/components/ui/Toast";

export function DeleteAdminReviewButton({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Remove this customer review? The product rating will be recalculated automatically."
    );
    if (!confirmed) return;

    setBusy(true);
    const res = await deleteReviewAction(reviewId);
    setBusy(false);

    if (!res.success) {
      showToast(res.error || "Could not remove review.", "error");
      return;
    }

    showToast("Review deleted and product rating recalculated.", "info");
    router.refresh();
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleDelete}
      aria-label="Delete review"
      className="rounded-full p-2 text-[#77736D] transition-colors hover:bg-[#F7F5F0] hover:text-[#FF623D] disabled:opacity-40"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
