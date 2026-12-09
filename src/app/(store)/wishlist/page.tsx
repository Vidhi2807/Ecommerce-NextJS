"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { RatingStars } from "@/components/ui/RatingStars";
import { getDiscountPercent } from "@/data/products";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { formatCurrency } from "@/lib/pricing";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { ProductDTO } from "@/types";

export default function WishlistPage() {
  const { status } = useSession();
  const productIds = useWishlistStore((s) => s.productIds);
  const { toggleWishlist } = useWishlistActions();
  const { addToCart } = useCartActions();

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        if (status === "authenticated") {
          const res = await fetch("/api/wishlist");
          const json = await res.json();
          if (active && json.success && json.data?.products) {
            setProducts(json.data.products);
          }
        } else if (productIds.length > 0) {
          const res = await fetch(
            `/api/products?ids=${encodeURIComponent(productIds.join(","))}&limit=48`
          );
          const json = await res.json();
          if (active && json.success && json.data?.products) {
            setProducts(json.data.products);
          }
        } else if (active) {
          setProducts([]);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    if (status !== "loading") {
      load();
    }

    return () => {
      active = false;
    };
  }, [status, productIds]);

  const handleMoveToBag = async (product: ProductDTO) => {
    if (product.stock <= 0) return;
    await addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || "/images/luxora-icon.svg",
      price: product.price,
      stock: product.stock,
      variant: product.variants?.[0]?.label ?? "",
      quantity: 1,
      isActive: product.isActive,
    });
    await toggleWishlist(product._id, product.name);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Curated Favorites
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
          Your Wishlist
        </h1>
        <p className="mt-1.5 text-sm text-[#77736D]">
          Save pieces you love and move them straight into your shopping bag anytime.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-[#E9E7E1] bg-white"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any piece while browsing LUXORA to curate your personal edit."
          actionLabel="Browse Collection"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.map((product) => {
            const discount = getDiscountPercent(product.price, product.originalPrice);
            const outOfStock = product.stock <= 0;

            return (
              <div
                key={product._id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white"
              >
                <Link
                  href={`/products/${product._id}`}
                  className="relative aspect-[4/5] overflow-hidden bg-[#F7F5F0]"
                >
                  <Image
                    src={product.images[0] || "/images/luxora-icon.svg"}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {discount > 0 && (
                    <span className="absolute left-3 top-3 z-10 rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-bold text-white">
                      -{discount}%
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      toggleWishlist(product._id, product.name);
                    }}
                    aria-label="Remove from wishlist"
                    className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#E9E7E1] bg-white text-[#77736D] hover:text-[#FF623D]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
                    {product.brand}
                  </p>
                  <Link
                    href={`/products/${product._id}`}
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
            );
          })}
        </div>
      )}
    </div>
  );
}
