import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductFilters } from "@/components/store/ProductFilters";
import { EmptyState } from "@/components/ui/EmptyState";
import { LUXORA_CATEGORIES } from "@/data/categories";
import { getCategoryTree, listProducts, slugify } from "@/lib/services/product.service";

export const revalidate = 60;

type Params = Promise<{ category: string }>;
type SearchParams = Promise<{
  search?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
}>;

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { category: categoryParam } = await params;
  const sp = await searchParams;

  const tree = await getCategoryTree();
  const decodedParam = decodeURIComponent(categoryParam);
  const matchedCategory = tree.find(
    (c) =>
      c.slug === decodedParam.toLowerCase() ||
      slugify(c.name) === slugify(decodedParam) ||
      c.name.toLowerCase() === decodedParam.toLowerCase()
  );

  const staticMeta = LUXORA_CATEGORIES.find(
    (c) =>
      c.slug === decodedParam.toLowerCase() ||
      c.name.toLowerCase() === decodedParam.toLowerCase()
  );

  if (tree.length > 0 && !matchedCategory && !staticMeta) {
    notFound();
  }

  const categoryName = matchedCategory?.name ?? staticMeta?.name ?? decodedParam;
  const categorySlug = matchedCategory?.slug ?? staticMeta?.slug ?? slugify(categoryName);

  const result = await listProducts({
    category: categoryName,
    subCategory: sp.subCategory,
    search: sp.search,
    brand: sp.brand,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    sort: sp.sort || "featured",
    page: sp.page ? Number(sp.page) : 1,
    limit: 12,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-[#77736D]">
        <Link href="/" className="hover:text-[#171717]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="hover:text-[#171717]">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#171717]">{categoryName}</span>
        {sp.subCategory && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[#FF623D]">{sp.subCategory}</span>
          </>
        )}
      </nav>

      <div className="mb-10 space-y-4 border-b border-[#E9E7E1] pb-8">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            Department
          </p>
          <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
            {categoryName}
          </h1>
          <p className="mt-1.5 text-sm text-[#77736D]">
            {staticMeta?.description ?? `${result.total} active pieces available`}
          </p>
        </div>

        {matchedCategory && matchedCategory.subCategories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/categories/${categorySlug}`}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                !sp.subCategory
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-[#E9E7E1] bg-white text-[#171717] hover:border-[#171717]"
              }`}
            >
              All {categoryName}
            </Link>
            {matchedCategory.subCategories.map((sub) => (
              <Link
                key={sub.name}
                href={`/categories/${categorySlug}?subCategory=${encodeURIComponent(
                  sub.name
                )}`}
                className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                  sp.subCategory?.toLowerCase() === sub.name.toLowerCase()
                    ? "border-[#FF623D] bg-[#FF623D] text-white"
                    : "border-[#E9E7E1] bg-white text-[#171717] hover:border-[#171717]"
                }`}
              >
                {sub.name} ({sub.count})
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <Suspense
            fallback={
              <div className="h-80 animate-pulse rounded-3xl border border-[#E9E7E1] bg-white" />
            }
          >
            <ProductFilters
              categories={result.facets.categories}
              subCategories={result.facets.subCategories}
              brands={result.facets.brands}
              hideCategoryFilter
            />
          </Suspense>
        </aside>

        <div className="lg:col-span-9">
          {result.products.length > 0 ? (
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
              {result.products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={PackageSearch}
              title="No pieces in this subcategory"
              description="Try viewing all items in this department or adjusting your filters."
              actionLabel={`View All ${categoryName}`}
              actionHref={`/categories/${categorySlug}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
