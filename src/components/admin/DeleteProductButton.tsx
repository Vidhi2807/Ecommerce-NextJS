"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProductAction } from "@/actions/product.actions";
import { useToast } from "@/components/ui/Toast";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete "${productName}"? If this product has existing orders, it will be soft-deleted (deactivated) instead.`
    );
    if (!confirmed) return;

    setLoading(true);
    const res = await deleteProductAction(productId);
    setLoading(false);

    if (!res.success) {
      showToast(res.error || "Failed to delete product.", "error");
      return;
    }

    showToast(res.message || "Product removed.", "info");
    router.refresh();
  };

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleDelete}
      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
    >
      <Trash2 className="h-3.5 w-3.5" />
      {loading ? "..." : "Delete"}
    </button>
  );
}
