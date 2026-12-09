"use client";

import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const resetDemoData = useAdminDemoStore((s) => s.resetDemoData);

  const [storeName, setStoreName] = useState("LUXORA");
  const [tagline, setTagline] = useState("Discover Your Everyday Luxury.");
  const [supportEmail, setSupportEmail] = useState("concierge@luxora.studio");
  const [freeShippingLimit, setFreeShippingLimit] = useState("999");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Studio preferences saved (Demo Preview).", "success");
  };

  const handleReset = () => {
    resetDemoData();
    showToast("All sample catalog, orders, and reviews restored.", "info");
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Configuration
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Studio Settings
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[#E9E7E1] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase text-[#77736D]">
              Brand Name
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase text-[#77736D]">
              Concierge Email
            </label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[11px] font-bold uppercase text-[#77736D]">
              Brand Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase text-[#77736D]">
              Free Shipping Threshold (₹)
            </label>
            <input
              type="number"
              value={freeShippingLimit}
              onChange={(e) => setFreeShippingLimit(e.target.value)}
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
        >
          <Save className="h-4 w-4" /> Save Preferences
        </button>
      </form>

      <div className="rounded-3xl border border-[#E9E7E1] bg-[#F7F5F0] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-extrabold text-[#171717]">Reset Demo Data</h2>
          <p className="text-xs text-[#77736D]">
            Restore the initial 24 products, sample orders, customers, and reviews in localStorage.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#171717] bg-white px-5 py-2.5 text-xs font-bold text-[#171717] hover:bg-[#171717] hover:text-white transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Restore Defaults
        </button>
      </div>
    </div>
  );
}
