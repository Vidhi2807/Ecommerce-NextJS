"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction } from "@/actions/order.actions";
import { useToast } from "@/components/ui/Toast";
import {
  getAllowedTransitions,
  type OrderStatus,
  type TransitionRule,
} from "@/lib/order-status";

export function AdminOrderActions({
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

  const allowedRules = getAllowedTransitions(status, "ADMIN", deliveredAt);
  const [pendingRule, setPendingRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (allowedRules.length === 0) {
    return (
      <p className="text-xs font-medium text-slate-500">
        No further admin transitions are permitted for status{" "}
        <span className="font-bold text-slate-800">{status}</span>.
      </p>
    );
  }

  const executeTransition = async (rule: TransitionRule, reasonText: string) => {
    setSubmitting(true);
    const res = await updateOrderStatusAction({
      orderId,
      status: rule.next,
      reason: reasonText,
    });
    setSubmitting(false);

    if (!res.success) {
      showToast(res.error || "Failed to update order status.", "error");
      return;
    }

    showToast(res.message || `Order marked ${rule.next}.`, "success");
    setPendingRule(null);
    setReason("");
    router.refresh();
  };

  const handleRuleClick = async (rule: TransitionRule) => {
    if (rule.requiresReason) {
      setPendingRule(rule);
      setReason("");
      return;
    }
    await executeTransition(rule, "");
  };

  const handleReasonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingRule) return;
    await executeTransition(pendingRule, reason);
  };

  return (
    <div className="space-y-4">
      {!pendingRule ? (
        <div className="flex flex-wrap gap-2.5">
          {allowedRules.map((rule) => {
            const btnStyle =
              rule.variant === "danger"
                ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                : rule.variant === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                : "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-500";

            return (
              <button
                key={rule.next}
                type="button"
                disabled={submitting}
                onClick={() => handleRuleClick(rule)}
                className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors disabled:opacity-50 ${btnStyle}`}
              >
                {submitting ? "Updating..." : rule.label}
              </button>
            );
          })}
        </div>
      ) : (
        <form
          onSubmit={handleReasonSubmit}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
        >
          <p className="text-sm font-bold text-slate-900">
            Reason required for: <span className="text-indigo-600">{pendingRule.label}</span>
          </p>
          <textarea
            required
            minLength={5}
            maxLength={500}
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter clear reason for this decision (min 5 characters)..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600 disabled:opacity-50"
            >
              {submitting ? "Saving..." : `Confirm ${pendingRule.label}`}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingRule(null);
                setReason("");
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
