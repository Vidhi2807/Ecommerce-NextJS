import { Suspense } from "react";
import { ShopView } from "@/components/store/ShopView";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-3xl bg-[#E9E7E1]" />
        </div>
      }
    >
      <ShopView />
    </Suspense>
  );
}
