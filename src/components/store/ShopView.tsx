"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Grid2X2,
  Grid3X3,
  LayoutGrid,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PageReveal, StaggerGrid, StaggerItem } from "@/components/motion/LuxoraMotion";
import { ProductCard } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { LUXORA_CATEGORIES } from "@/data/categories";
import { getDiscountPercent } from "@/data/products";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export function ShopView({
  lockedCategory,
  pageTitle = "The Collection",
  pageSubtitle = "Every piece is selected for quiet utility, tactile materials, and enduring form.",
}: {
  lockedCategory?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}) {
  const searchParams = useSearchParams();
  const allProducts = useAdminDemoStore((s) => s.products).filter((p) => p.isActive);

  const initialSearch = searchParams.get("search") ?? "";
  const initialCategory = lockedCategory ?? searchParams.get("category") ?? "ALL";
  const initialSubCategory = searchParams.get("subCategory") ?? "ALL";
  const initialFilter = searchParams.get("filter") ?? "";

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSubCategory, setSelectedSubCategory] = useState(initialSubCategory);
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyNew, setOnlyNew] = useState(initialFilter === "new");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "featured");
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const brands = useMemo(() => {
    return Array.from(new Set(allProducts.map((p) => p.brand))).sort();
  }, [allProducts]);

  const subCategories = useMemo(() => {
    const base =
      selectedCategory === "ALL"
        ? allProducts
        : allProducts.filter(
            (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
          );
    return Array.from(new Set(base.map((p) => p.subCategory))).sort();
  }, [allProducts, selectedCategory]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;

    const result = allProducts.filter((p) => {
      if (q) {
        const match =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q);
        if (!match) return false;
      }

      if (
        selectedCategory !== "ALL" &&
        p.category.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }

      if (
        selectedSubCategory !== "ALL" &&
        p.subCategory.toLowerCase() !== selectedSubCategory.toLowerCase()
      ) {
        return false;
      }

      if (selectedBrand !== "ALL" && p.brand !== selectedBrand) {
        return false;
      }

      if (onlyNew && !p.isNewArrival) {
        return false;
      }

      if (p.price < min || p.price > max) {
        return false;
      }

      return true;
    });

    const sorted = [...result];
    switch (sort) {
      case "price_asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "discount":
        sorted.sort(
          (a, b) =>
            getDiscountPercent(b.price, b.originalPrice) -
            getDiscountPercent(a.price, a.originalPrice)
        );
        break;
      case "newest":
        sorted.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
        break;
      case "featured":
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
        break;
    }

    return sorted;
  }, [
    allProducts,
    search,
    selectedCategory,
    selectedSubCategory,
    selectedBrand,
    minPrice,
    maxPrice,
    onlyNew,
    sort,
  ]);

  const clearFilters = () => {
    setSearch("");
    if (!lockedCategory) setSelectedCategory("ALL");
    setSelectedSubCategory("ALL");
    setSelectedBrand("ALL");
    setMinPrice("");
    setMaxPrice("");
    setOnlyNew(false);
    setSort("featured");
  };

  const gridClass =
    gridCols === 2
      ? "grid-cols-2 lg:grid-cols-2"
      : gridCols === 4
      ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
      : "grid-cols-2 md:grid-cols-2 xl:grid-cols-3";

  const FilterPanel = (
    <div className="space-y-6 rounded-3xl border border-[#E9E7E1] bg-white p-6">
      <div className="flex items-center justify-between border-b border-[#E9E7E1] pb-4">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#171717]">
          Refine Selection
        </span>
        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#77736D] hover:text-[#FF623D]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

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

      {/* Categories */}
      {!lockedCategory && (
        <div>
          <label className="mb-2.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Category
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ALL");
                setSelectedSubCategory("ALL");
              }}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === "ALL"
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-[#E9E7E1] bg-[#F7F5F0] text-[#171717] hover:border-[#171717]"
              }`}
            >
              All
            </button>
            {LUXORA_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.name);
                  setSelectedSubCategory("ALL");
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory.toLowerCase() === cat.name.toLowerCase()
                    ? "border-[#171717] bg-[#171717] text-white"
                    : "border-[#E9E7E1] bg-[#F7F5F0] text-[#171717] hover:border-[#171717]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subcategories */}
      <div>
        <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
          Subcategory
        </label>
        <select
          value={selectedSubCategory}
          onChange={(e) => setSelectedSubCategory(e.target.value)}
          className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-xs font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
        >
          <option value="ALL">All Subcategories</option>
          {subCategories.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>
      </div>

      {/* Brands */}
      <div>
        <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
          Brand
        </label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-xs font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
        >
          <option value="ALL">All Brands</option>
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

      {/* Toggle */}
      <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#171717]">
        <input
          type="checkbox"
          checked={onlyNew}
          onChange={(e) => setOnlyNew(e.target.checked)}
          className="h-4 w-4 rounded border-[#E9E7E1] accent-[#FF623D]"
        />
        Only New Arrivals
      </label>
    </div>
  );

  return (
    <PageReveal className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-10 flex flex-col gap-4 border-b border-[#E9E7E1] pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            LUXORA Studio
          </p>
          <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717] sm:text-5xl">
            {pageTitle}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#77736D]">{pageSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Mobile Filter Trigger */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-[#E9E7E1] bg-white px-4 py-2.5 text-xs font-bold text-[#171717] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>

          {/* Product Count */}
          <span className="rounded-full bg-[#E9E7E1] px-3.5 py-2 text-xs font-bold text-[#171717]">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "piece" : "pieces"}
          </span>

          {/* Sort Dropdown */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="rounded-full border border-[#E9E7E1] bg-white px-4 py-2.5 text-xs font-bold text-[#171717] focus:border-[#171717] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Highest Discount</option>
          </select>

          {/* Grid Layout Controls */}
          <div className="hidden md:inline-flex items-center gap-1 rounded-full border border-[#E9E7E1] bg-white p-1">
            <button
              type="button"
              onClick={() => setGridCols(2)}
              aria-label="2 columns"
              className={`rounded-full p-1.5 transition-colors ${
                gridCols === 2 ? "bg-[#171717] text-white" : "text-[#77736D] hover:text-[#171717]"
              }`}
            >
              <Grid2X2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setGridCols(3)}
              aria-label="3 columns"
              className={`rounded-full p-1.5 transition-colors ${
                gridCols === 3 ? "bg-[#171717] text-white" : "text-[#77736D] hover:text-[#171717]"
              }`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setGridCols(4)}
              aria-label="4 columns"
              className={`rounded-full p-1.5 transition-colors ${
                gridCols === 4 ? "bg-[#171717] text-white" : "text-[#77736D] hover:text-[#171717]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Filters */}
      {mobileFiltersOpen && (
        <div className="mb-8 lg:hidden">
          <div className="mb-2 flex justify-end">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#77736D]"
            >
              <X className="h-4 w-4" /> Close Filters
            </button>
          </div>
          {FilterPanel}
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28">{FilterPanel}</div>
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No objects match these filters"
              description="Try widening your price range, switching categories, or resetting your search keywords."
            />
          ) : (
            <StaggerGrid className={`grid gap-4 sm:gap-6 ${gridClass}`}>
              {filteredProducts.map((product) => (
                <StaggerItem key={product.id}>
                  <ProductCard product={product} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </div>
    </PageReveal>
  );
}
