import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#F7F5F0] px-4 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#E9E7E1] bg-white text-[#FF623D]">
        <Compass className="h-7 w-7" />
      </div>
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF623D]">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#171717]">
        Piece not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#77736D]">
        The page or object you are looking for may have moved or is no longer available.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#171717] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
        >
          Back to Home
        </Link>
        <Link
          href="/products"
          className="rounded-full border border-[#E9E7E1] bg-white px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#171717] hover:border-[#171717] transition-colors"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
