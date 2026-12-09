import { isGoogleAuthConfigured } from "@/auth";
import { isDatabaseConfigured } from "@/lib/mongodb";
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  const dbReady = isDatabaseConfigured();
  const googleReady = isGoogleAuthConfigured();

  return (
    <div className="max-w-3xl space-y-8">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Configuration
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          LUXORA Studio Settings
        </h1>
      </div>

      <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 sm:p-8 space-y-4">
        <h2 className="text-base font-extrabold text-[#171717]">Platform Status</h2>
        <dl className="divide-y divide-[#E9E7E1] text-sm">
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-[#77736D]">Brand</dt>
            <dd className="font-bold text-[#171717]">LUXORA — Discover Your Everyday Luxury.</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-[#77736D]">MongoDB Atlas Connection</dt>
            <dd className={`font-bold ${dbReady ? "text-emerald-700" : "text-[#FF623D]"}`}>
              {dbReady ? "Configured" : "Pending MONGODB_URI"}
            </dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-[#77736D]">Google OAuth Provider</dt>
            <dd className={`font-bold ${googleReady ? "text-emerald-700" : "text-[#77736D]"}`}>
              {googleReady ? "Enabled" : "Credentials Not Set"}
            </dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-[#77736D]">Payment Method</dt>
            <dd className="font-bold text-[#171717]">Cash on Delivery (COD) Only</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-[#77736D]">Free Shipping Threshold</dt>
            <dd className="font-bold text-[#171717]">₹{FREE_SHIPPING_THRESHOLD}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-[#77736D]">Standard Shipping Fee</dt>
            <dd className="font-bold text-[#171717]">₹{STANDARD_SHIPPING_FEE}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
