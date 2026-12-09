"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

interface ProductFiltersProps {
  categories: string[];
  subCategories: string[];
  brands: string[];
  hideCategoryFilter?: boolean;
}

export function ProductFilters({
  categories,
  subCategories,
  brands,
  hideCategoryFilter = false,
}: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const activeSort = searchParams.get("sort") ?? "featured";
  const onlyNew = searchParams.get("filter") === "new";

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value && value.trim()) {
        params.set(key, value.trim());
      } else {
        params.delete(key);
      }
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleApplyForm = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      search: search || null,
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
    });
    setMobileOpen(false);
  };

  const handleReset = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setMobileOpen(false);
    router.push(pathname);
  };

  const panelBody = (
    <div className="space-y-6 rounded-3xl border border-[#E9E7E1] bg-white p-6">
      <div className="flex items-center justify-between border-b border-[#E9E7E1] pb-4">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#171717]">
          Refine Selection
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#77736D] hover:text-[#FF623D]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <form onSubmit={handleApplyForm} className="space-y-5">
        {/* Search */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Keyword or brand..."
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-2.5 pl-10 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Sort */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Sort By
          </label>
          <select
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-xs font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
          >
            <option value="featured">Featured Curation</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popularity">Most Popular</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        {/* Categories */}
        {!hideCategoryFilter && (
          <div>
            <label className="mb-2.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => updateParams({ category: null, subCategory: null })}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  !activeCategory
                    ? "border-[#171717] bg-[#171717] text-white"
                    : "border-[#E9E7E1] bg-[#F7F5F0] text-[#171717] hover:border-[#171717]"
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateParams({ category: cat, subCategory: null })}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeCategory.toLowerCase() === cat.toLowerCase()
                      ? "border-[#171717] bg-[#171717] text-white"
                      : "border-[#E9E7E1] bg-[#F7F5F0] text-[#171717] hover:border-[#171717]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Subcategory */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Subcategory
          </label>
          <select
            value={activeSubCategory}
            onChange={(e) => updateParams({ subCategory: e.target.value || null })}
            className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-xs font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
          >
            <option value="">All Subcategories</option>
            {subCategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        {/* Brand */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Brand
          </label>
          <select
            value={activeBrand}
            onChange={(e) => updateParams({ brand: e.target.value || null })}
            className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-xs font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
          >
            <option value="">All Brands</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Price Range (₹)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ₹"
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-3.5 py-2 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹"
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-3.5 py-2 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
            />
          </div>
        </div>

        {/* New Arrivals Filter */}
        <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#171717]">
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => updateParams({ filter: e.target.checked ? "new" : null })}
            className="h-4 w-4 rounded border-[#E9E7E1] accent-[#FF623D]"
          />
          Only New Arrivals
        </label>

        <button
          type="submit"
          className="w-full rounded-full bg-[#171717] py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF623D]"
        >
          Apply Filters
        </button>
      </form>
    </div>
  );

  return (
    <>
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-[#E9E7E1] bg-white px-4 py-2.5 text-xs font-bold text-[#171717]"
        >
          {mobileOpen ? <X className="h-3.5 w-3.5" /> : <SlidersHorizontal className="h-3.5 w-3.5" />}
          {mobileOpen ? "Hide Filters" : "Filter & Sort"}
        </button>
      </div>

      {mobileOpen && <div className="mb-6 lg:hidden">{panelBody}</div>}
      <div className="hidden lg:block sticky top-28">{panelBody}</div>
    </>
  );
}
