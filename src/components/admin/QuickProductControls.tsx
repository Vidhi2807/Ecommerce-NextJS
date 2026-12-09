"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProductAction } from "@/actions/product.actions";
import { useToast } from "@/components/ui/Toast";

export function QuickProductControls({
  productId,
  initialStock,
  isActive,
  isFeatured,
  isNewArrival,
}: {
  productId: string;
  initialStock: number;
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [stock, setStock] = useState(String(initialStock));
  const [busy, setBusy] = useState(false);

  const patchField = async (patch: Record<string, unknown>, msg: string) => {
    setBusy(true);
    const res = await updateProductAction(productId, patch);
    setBusy(false);
    if (!res.success) {
      showToast(res.error || "Update failed.", "error");
      return;
    }
    showToast(msg, "success");
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center gap-1 rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-2 py-0.5">
        <input
          type="number"
          min={0}
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="w-12 bg-transparent text-center text-xs font-bold text-[#171717] focus:outline-none"
          aria-label="Stock quantity"
        />
        <button
          type="button"
          disabled={busy || Number(stock) === initialStock}
          onClick={() =>
            patchField({ stock: Math.max(0, Number(stock) || 0) }, "Stock updated.")
          }
          className="rounded-full bg-[#171717] px-2 py-0.5 text-[10px] font-bold text-white disabled:opacity-30"
        >
          Save
        </button>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={() =>
          patchField(
            { isActive: !isActive },
            isActive ? "Product deactivated." : "Product activated."
          )
        }
        className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
          isActive
            ? "bg-[#171717] text-white"
            : "bg-[#E9E7E1] text-[#77736D]"
        }`}
      >
        {isActive ? "Active" : "Inactive"}
      </button>

      <button
        type="button"
        disabled={busy}
        onClick={() =>
          patchField(
            { isFeatured: !isFeatured },
            isFeatured ? "Removed from Featured." : "Marked Featured."
          )
        }
        className={`rounded-full border px-2 py-1 text-[10px] font-bold ${
          isFeatured
            ? "border-[#FF623D] bg-[#FF623D]/15 text-[#FF623D]"
            : "border-[#E9E7E1] text-[#77736D]"
        }`}
      >
        Featured
      </button>

      <button
        type="button"
        disabled={busy}
        onClick={() =>
          patchField(
            { isNewArrival: !isNewArrival },
            isNewArrival ? "Removed New Arrival tag." : "Marked New Arrival."
          )
        }
        className={`rounded-full border px-2 py-1 text-[10px] font-bold ${
          isNewArrival
            ? "border-[#171717] bg-[#F7F5F0] text-[#171717]"
            : "border-[#E9E7E1] text-[#77736D]"
        }`}
      >
        New
      </button>
    </div>
  );
}
