import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ShopView } from "@/components/store/ShopView";
import { LUXORA_CATEGORIES } from "@/data/categories";

type Params = Promise<{ category: string }>;

export default async function CategoryDetailPage({ params }: { params: Params }) {
  const { category } = await params;
  const decoded = decodeURIComponent(category).toLowerCase();

  const matched = LUXORA_CATEGORIES.find(
    (c) => c.slug.toLowerCase() === decoded || c.name.toLowerCase() === decoded
  );

  if (!matched) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-3xl bg-[#E9E7E1]" />
        </div>
      }
    >
      <ShopView
        lockedCategory={matched.name}
        pageTitle={matched.name}
        pageSubtitle={matched.description}
      />
    </Suspense>
  );
}
