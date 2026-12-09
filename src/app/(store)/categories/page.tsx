"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageReveal, StaggerGrid, StaggerItem } from "@/components/motion/LuxoraMotion";
import { LUXORA_CATEGORIES } from "@/data/categories";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function CategoriesPage() {
  const products = useAdminDemoStore((s) => s.products).filter((p) => p.isActive);

  return (
    <PageReveal className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-12 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Departments
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717] sm:text-5xl">
          Explore by Category
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#77736D]">
          Browse our six signature departments, each thoughtfully organized into focused subcategories.
        </p>
      </div>

      <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {LUXORA_CATEGORIES.map((cat) => {
          const count = products.filter((p) => p.category === cat.name).length;

          return (
            <StaggerItem key={cat.id}>
              <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E9E7E1] bg-white transition-all hover:-translate-y-1 hover:border-[#171717]">
                <Link
                  href={`/categories/${cat.slug}`}
                  className="relative aspect-[16/10] overflow-hidden bg-[#F7F5F0]"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#171717] backdrop-blur-xs">
                    {count} {count === 1 ? "piece" : "pieces"}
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
                        key={sub}
                        href={`/categories/${cat.slug}?subCategory=${encodeURIComponent(sub)}`}
                        className="rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-3 py-1 text-xs font-semibold text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#171717] hover:text-white"
                      >
                        {sub}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGrid>
    </PageReveal>
  );
}
