"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F7F5F0] px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#E9E7E1] bg-white text-[#FF623D]">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-extrabold text-[#171717]">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-[#77736D]">
        {error?.message || "An unexpected error occurred while rendering this view."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex items-center rounded-full border border-[#E9E7E1] bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#171717] hover:border-[#171717] transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
