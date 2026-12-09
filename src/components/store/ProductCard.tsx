"use client";

import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import { RatingStars } from "@/components/ui/RatingStars";
import { SafeImage } from "@/components/ui/SafeImage";
import { getDiscountPercent } from "@/data/products";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { formatCurrency } from "@/lib/pricing";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useCartActions();
  const { isWishlisted, toggleWishlist } = useWishlistActions();

  const saved = isWishlisted(product._id);
  const outOfStock = product.stock <= 0;
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const defaultVariant = product.variants?.[0]?.label ?? "";
  const variantStock =
    product.variants?.[0]?.stock !== undefined
      ? Math.min(product.stock, product.variants[0].stock)
      : product.stock;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    await addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || "/images/luxora-icon.svg",
      price: product.price,
      stock: variantStock > 0 ? variantStock : product.stock,
      variant: defaultVariant,
      quantity: 1,
      isActive: product.isActive,
    });
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product._id, product.name);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-15px_rgba(23,23,23,0.12)]">
      <Link
        href={`/products/${product._id}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#F7F5F0]"
      >
        <SafeImage
          src={product.images[0] || "/images/product-placeholder.svg"}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
          {discount > 0 && !outOfStock && (
            <span className="rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              -{discount}%
            </span>
          )}
          {product.isNewArrival && !outOfStock && (
            <span className="rounded-full bg-[#FF623D] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              New
            </span>
          )}
          {outOfStock && (
            <span className="rounded-full bg-[#171717]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F7F5F0]">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
            saved
              ? "border-[#FF623D] bg-[#FF623D] text-white"
              : "border-[#E9E7E1] bg-white/90 text-[#171717] backdrop-blur-xs hover:border-[#171717]"
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? "fill-white" : ""}`} />
        </button>

        {/* Quick Add Hover Overlay */}
        <div className="absolute inset-x-3 bottom-3 z-10 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#171717]/95 py-2.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs transition-colors hover:bg-[#FF623D] disabled:cursor-not-allowed disabled:bg-[#E9E7E1] disabled:text-[#77736D]"
          >
            <Plus className="h-3.5 w-3.5" />
            {outOfStock ? "Out of Stock" : "Quick Add"}
          </button>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
          <span className="truncate">{product.brand}</span>
          <span className="truncate">{product.category}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-[#171717] transition-colors group-hover:text-[#FF623D]"
        >
          {product.name}
        </Link>

        <div className="mt-2">
          <RatingStars rating={product.rating} numReviews={product.numReviews} />
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-2 pt-3">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
            <span className="text-sm sm:text-base font-extrabold text-[#171717]">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-[11px] sm:text-xs text-[#77736D] line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            className="inline-flex lg:hidden shrink-0 items-center justify-center rounded-full bg-[#171717] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#FF623D] disabled:bg-[#E9E7E1] disabled:text-[#77736D]"
          >
            {outOfStock ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
