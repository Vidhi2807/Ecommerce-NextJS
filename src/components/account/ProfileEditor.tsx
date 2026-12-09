"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { updateProfileNameAction } from "@/actions/profile.actions";
import { useToast } from "@/components/ui/Toast";

export function ProfileEditor({ initialName }: { initialName: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfileNameAction(name);
    setSaving(false);

    if (!res.success) {
      showToast(res.error || "Failed to update name.", "error");
      return;
    }

    showToast("Display name updated.", "success");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
          Display Name
        </label>
        <input
          type="text"
          required
          minLength={2}
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#171717] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] disabled:opacity-50 transition-colors"
      >
        <Save className="h-3.5 w-3.5" />
        {saving ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
