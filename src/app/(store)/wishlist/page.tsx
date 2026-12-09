"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { PageReveal, StaggerGrid, StaggerItem } from "@/components/motion/LuxoraMotion";
import { EmptyState } from "@/components/ui/EmptyState";
import { RatingStars } from "@/components/ui/RatingStars";
import { getDiscountPercent, type LuxoraProduct } from "@/data/products";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function WishlistPage() {
  const products = useAdminDemoStore((s) => s.products);
  const { productIds, isHydrated, toggleWishlist } = useWishlistActions();
  const { addToCart } = useCartActions();

  const savedProducts = products.filter((p) => productIds.includes(p.id));

  const handleMoveToBag = (product: LuxoraProduct) => {
    if (product.stock <= 0) return;
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.images[0],
      price: product.price,
      stock: product.stock,
      variant: product.variants?.[0]?.label ?? "",
      quantity: 1,
      isActive: product.isActive,
    });
    toggleWishlist(product.id, product.name);
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-72 animate-pulse rounded-3xl bg-[#E9E7E1]" />
      </div>
    );
  }

  return (
    <PageReveal className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Curated Favorites
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
          Your Wishlist ({savedProducts.length})
        </h1>
        <p className="mt-1.5 text-sm text-[#77736D]">
          Save pieces you love and move them straight into your shopping bag anytime.
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any piece while browsing LUXORA to curate your personal edit."
          actionLabel="Browse Collection"
          actionHref="/products"
        />
      ) : (
        <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((product) => {
            const discount = getDiscountPercent(product.price, product.originalPrice);
            const outOfStock = product.stock <= 0;

            return (
              <StaggerItem key={product.id}>
                <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white">
                  <Link
                    href={`/products/${product.id}`}
                    className="relative aspect-[4/5] overflow-hidden bg-[#F7F5F0]"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {discount > 0 && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-bold text-white">
                        -{discount}%
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        toggleWishlist(product.id, product.name);
                      }}
                      aria-label="Remove from wishlist"
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#E9E7E1] bg-white text-[#77736D] hover:text-[#FF623D]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
                      {product.brand}
                    </p>
                    <Link
                      href={`/products/${product.id}`}
                      className="mt-1 line-clamp-1 text-sm font-bold text-[#171717] hover:text-[#FF623D]"
                    >
                      {product.name}
                    </Link>
                    <div className="mt-1.5">
                      <RatingStars rating={product.rating} numReviews={product.numReviews} />
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-base font-extrabold text-[#171717]">
                        {formatCurrency(product.price)}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="text-xs text-[#77736D] line-through">
                          {formatCurrency(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleMoveToBag(product)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF623D] disabled:bg-[#E9E7E1] disabled:text-[#77736D]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {outOfStock ? "Sold Out" : "Move to Bag"}
                    </button>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      )}
    </PageReveal>
  );
}
