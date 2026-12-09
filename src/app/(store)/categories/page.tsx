import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";
import { LUXORA_CATEGORIES } from "@/data/categories";
import { getCategoryTree } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const tree = await getCategoryTree();

  const items = tree.map((cat) => {
    const meta = LUXORA_CATEGORIES.find(
      (c) => c.name.toLowerCase() === cat.name.toLowerCase()
    );
    return {
      name: cat.name,
      slug: cat.slug,
      productCount: cat.productCount,
      image: cat.image || meta?.image || "/images/product-placeholder.svg",
      tagline: cat.tagline || meta?.tagline || "Curated Objects",
      description:
        cat.description ||
        meta?.description ||
        `Explore all pieces inside the ${cat.name} department.`,
      subCategories: cat.subCategories,
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-12 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Departments
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717] sm:text-5xl">
          Explore by Category
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#77736D]">
          Browse our curated departments and nested subcategories backed directly by MongoDB inventory.
        </p>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((cat) => (
            <div
              key={cat.name}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E9E7E1] bg-white transition-all hover:-translate-y-1 hover:border-[#171717]"
            >
              <Link
                href={`/categories/${cat.slug}`}
                className="relative aspect-[16/10] overflow-hidden bg-[#F7F5F0]"
              >
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#171717] backdrop-blur-xs">
                  {cat.productCount} {cat.productCount === 1 ? "piece" : "pieces"}
                </span>
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/categories/${cat.slug}`}
                      className="text-xl font-extrabold text-[#171717] group-hover:text-[#FF623D] transition-colors"
                    >
                      {cat.name}
                    </Link>
                    <p className="mt-0.5 text-xs font-medium text-[#FF623D]">
                      {cat.tagline}
                    </p>
                  </div>
                  <Link
                    href={`/categories/${cat.slug}`}
                    aria-label={`Browse ${cat.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E9E7E1] text-[#171717] transition-colors group-hover:bg-[#171717] group-hover:text-white"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#77736D]">
                  {cat.description}
                </p>

                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  {cat.subCategories.map((sub) => (
                    <Link
                      key={sub.name}
                      href={`/categories/${cat.slug}?subCategory=${encodeURIComponent(
                        sub.name
                      )}`}
                      className="rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-3 py-1 text-xs font-semibold text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#171717] hover:text-white"
                    >
                      {sub.name} ({sub.count})
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Layers}
          title="No categories available yet"
          description="Categories will appear here as soon as items are added to the catalog."
          actionLabel="Explore All Products"
          actionHref="/products"
        />
      )}
    </div>
  );
}
