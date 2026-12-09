"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";

export function AdminMessageStatusSelect({
  messageId,
  currentStatus,
}: {
  messageId: string;
  currentStatus: "NEW" | "READ" | "RESOLVED";
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleChange = async (nextStatus: "NEW" | "READ" | "RESOLVED") => {
    setBusy(true);
    try {
      const res = await fetch(`/api/contact/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error || "Failed to update message status.", "error");
        return;
      }
      showToast(`Message marked ${nextStatus}.`, "success");
      router.refresh();
    } catch {
      showToast("Network error updating message.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <select
      disabled={busy}
      value={currentStatus}
      onChange={(e) =>
        handleChange(e.target.value as "NEW" | "READ" | "RESOLVED")
      }
      aria-label="Message status"
      className="rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-3 py-1.5 text-xs font-bold text-[#171717] focus:border-[#171717] focus:outline-none disabled:opacity-50"
    >
      <option value="NEW">NEW</option>
      <option value="READ">READ</option>
      <option value="RESOLVED">RESOLVED</option>
    </select>
  );
}
