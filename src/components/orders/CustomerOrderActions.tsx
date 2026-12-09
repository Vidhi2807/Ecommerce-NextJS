"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, XCircle } from "lucide-react";
import { cancelOrderAction, requestReturnAction } from "@/actions/order.actions";
import { useToast } from "@/components/ui/Toast";
import { getAllowedTransitions, RETURN_WINDOW_DAYS, type OrderStatus } from "@/lib/order-status";

export function CustomerOrderActions({
  orderId,
  status,
  deliveredAt,
}: {
  orderId: string;
  status: OrderStatus;
  deliveredAt?: string | null;
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const allowed = getAllowedTransitions(status, "USER", deliveredAt);
  const canCancel = allowed.some((r) => r.next === "CANCELLED");
  const canReturn = allowed.some((r) => r.next === "RETURN_REQUESTED");

  const [activeAction, setActiveAction] = useState<"CANCEL" | "RETURN" | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!canCancel && !canReturn) {
    if (status === "DELIVERED") {
      return (
        <p className="text-xs text-slate-500">
          The {RETURN_WINDOW_DAYS}-day return window for this delivered order has closed.
        </p>
      );
    }
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const res =
      activeAction === "CANCEL"
        ? await cancelOrderAction({ orderId, reason })
        : await requestReturnAction({ orderId, reason });

    setSubmitting(false);

    if (!res.success) {
      showToast(res.error || "Action could not be completed.", "error");
      return;
    }

    showToast(res.message || "Order updated.", "success");
    setActiveAction(null);
    setReason("");
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {!activeAction ? (
        <div className="flex flex-wrap gap-3">
          {canCancel && (
            <button
              type="button"
              onClick={() => setActiveAction("CANCEL")}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
            >
              <XCircle className="h-4 w-4" />
              Cancel Order
            </button>
          )}

          {canReturn && (
            <button
              type="button"
              onClick={() => setActiveAction("RETURN")}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Request Return (within 7 days)
            </button>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
        >
          <p className="text-sm font-bold text-slate-900">
            {activeAction === "CANCEL"
              ? "Please provide a reason for cancelling this order"
              : "Please provide a reason for requesting a return"}
          </p>
          <textarea
            required
            minLength={5}
            maxLength={500}
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe your reason (minimum 5 characters)..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600 disabled:opacity-50 transition-colors"
            >
              {submitting
                ? "Submitting..."
                : activeAction === "CANCEL"
                ? "Confirm Cancellation"
                : "Submit Return Request"}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveAction(null);
                setReason("");
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Back
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
