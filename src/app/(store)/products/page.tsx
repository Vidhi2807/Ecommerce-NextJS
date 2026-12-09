import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductFilters } from "@/components/store/ProductFilters";
import { EmptyState } from "@/components/ui/EmptyState";
import { listProducts } from "@/lib/services/product.service";

export const revalidate = 60;

type SearchParams = Promise<{
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  filter?: string;
  sort?: string;
  page?: string;
}>;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const onlyNew = sp.filter === "new";

  const result = await listProducts({
    search: sp.search,
    category: sp.category,
    subCategory: sp.subCategory,
    brand: sp.brand,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    onlyNew,
    sort: sp.sort || (onlyNew ? "newest" : "featured"),
    page,
    limit: 12,
  });

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (sp.search) params.set("search", sp.search);
    if (sp.category) params.set("category", sp.category);
    if (sp.subCategory) params.set("subCategory", sp.subCategory);
    if (sp.brand) params.set("brand", sp.brand);
    if (sp.minPrice) params.set("minPrice", sp.minPrice);
    if (sp.maxPrice) params.set("maxPrice", sp.maxPrice);
    if (sp.filter) params.set("filter", sp.filter);
    if (sp.sort) params.set("sort", sp.sort);
    params.set("page", String(targetPage));
    return `/products?${params.toString()}`;
  };

  const titleText = sp.search
    ? `Results for "${sp.search}"`
    : onlyNew
    ? "New Arrivals"
    : sp.category
    ? sp.category
    : "The Collection";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-3 border-b border-[#E9E7E1] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            LUXORA Studio
          </p>
          <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
            {titleText}
          </h1>
          <p className="mt-1.5 text-sm text-[#77736D]">
            Every piece is selected for quiet utility, tactile materials, and enduring form.
          </p>
        </div>

        <span className="self-start rounded-full bg-[#E9E7E1] px-4 py-2 text-xs font-bold text-[#171717] sm:self-auto">
          Showing {result.products.length} of {result.total}{" "}
          {result.total === 1 ? "piece" : "pieces"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-3xl border border-[#E9E7E1] bg-white" />
            }
          >
            <ProductFilters
              categories={result.facets.categories}
              subCategories={result.facets.subCategories}
              brands={result.facets.brands}
            />
          </Suspense>
        </aside>

        <div className="lg:col-span-9 space-y-8">
          {result.products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
                {result.products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {result.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[#E9E7E1] pt-6">
                  <p className="text-xs font-medium text-[#77736D]">
                    Page <span className="font-bold text-[#171717]">{result.page}</span> of{" "}
                    <span className="font-bold text-[#171717]">{result.totalPages}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <Link
                      href={buildPageHref(Math.max(1, result.page - 1))}
                      aria-disabled={result.page <= 1}
                      className={`inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                        result.page <= 1
                          ? "pointer-events-none border-[#E9E7E1] bg-[#E9E7E1]/60 text-[#77736D]"
                          : "border-[#E9E7E1] bg-white text-[#171717] hover:border-[#171717]"
                      }`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </Link>
                    <Link
                      href={buildPageHref(Math.min(result.totalPages, result.page + 1))}
                      aria-disabled={result.page >= result.totalPages}
                      className={`inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                        result.page >= result.totalPages
                          ? "pointer-events-none border-[#E9E7E1] bg-[#E9E7E1]/60 text-[#77736D]"
                          : "border-[#E9E7E1] bg-white text-[#171717] hover:border-[#171717]"
                      }`}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={PackageSearch}
              title="No matching pieces found"
              description="Try adjusting your search keywords, category, brand, or price range filters."
              actionLabel="Clear All Filters"
              actionHref="/products"
            />
          )}
        </div>
      </div>
    </div>
  );
}
