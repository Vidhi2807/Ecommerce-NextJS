"use client";

import { useState } from "react";
import {
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  ZoomIn,
} from "lucide-react";
import { RatingStars } from "@/components/ui/RatingStars";
import { SafeImage } from "@/components/ui/SafeImage";
import { getDiscountPercent } from "@/data/products";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { formatCurrency } from "@/lib/pricing";
import type { ProductDTO } from "@/types";

export function ProductDetailsClient({ product }: { product: ProductDTO }) {
  const { addToCart } = useCartActions();
  const { isWishlisted, toggleWishlist } = useWishlistActions();

  const [selectedImage, setSelectedImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants?.[0]?.label ?? ""
  );
  const [quantity, setQuantity] = useState(1);

  const activeVariantObj = product.variants?.find((v) => v.label === selectedVariant);
  const availableStock = activeVariantObj
    ? Math.min(product.stock, activeVariantObj.stock)
    : product.stock;

  const isOutOfStock = availableStock <= 0;
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const saved = isWishlisted(product._id);

  const handleVariantChange = (label: string) => {
    setSelectedVariant(label);
    const vObj = product.variants?.find((v) => v.label === label);
    const nextStock = vObj ? Math.min(product.stock, vObj.stock) : product.stock;
    setQuantity((q) => Math.max(1, Math.min(q, Math.max(1, nextStock))));
  };

  const handleAddToBag = async () => {
    if (isOutOfStock) return;
    await addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || "/images/luxora-icon.svg",
      price: product.price,
      stock: availableStock,
      variant: selectedVariant,
      quantity,
      isActive: product.isActive,
    });
  };

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
      {/* Left: Gallery */}
      <div className="space-y-4 lg:col-span-6">
        <div
          onClick={() => setIsZoomed((z) => !z)}
          className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-[28px] border border-[#E9E7E1] bg-white"
        >
          <SafeImage
            src={product.images[selectedImage] || product.images[0] || "/images/product-placeholder.svg"}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={`object-cover transition-transform duration-500 ${
              isZoomed ? "scale-135" : "group-hover:scale-105"
            }`}
          />
          <span className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#171717]/80 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs">
            <ZoomIn className="h-3.5 w-3.5" />
            {isZoomed ? "Click to reset" : "Click to zoom"}
          </span>
        </div>

        {product.images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedImage(idx);
                  setIsZoomed(false);
                }}
                className={`relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                  selectedImage === idx
                    ? "border-[#171717]"
                    : "border-[#E9E7E1] opacity-65 hover:opacity-100"
                }`}
              >
                <SafeImage
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Product Info */}
      <div className="flex flex-col space-y-6 lg:col-span-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            {product.brand} • {product.subCategory}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <RatingStars
              rating={product.rating}
              numReviews={product.numReviews}
              size="md"
            />
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                isOutOfStock
                  ? "bg-[#E9E7E1] text-[#77736D]"
                  : availableStock <= 8
                  ? "bg-[#FF623D]/15 text-[#FF623D]"
                  : "bg-[#171717] text-white"
              }`}
            >
              {isOutOfStock ? "Out of Stock" : `${availableStock} Available`}
            </span>
          </div>
        </div>

        {/* Pricing */}
        <div className="flex flex-wrap items-baseline gap-3 border-y border-[#E9E7E1] py-5">
          <span className="text-3xl font-extrabold text-[#171717]">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice > product.price && (
            <>
              <span className="text-lg text-[#77736D] line-through">
                {formatCurrency(product.originalPrice)}
              </span>
              <span className="rounded-full bg-[#FF623D] px-3 py-1 text-xs font-bold text-white">
                Save {discount}%
              </span>
            </>
          )}
        </div>

        <p className="text-sm leading-relaxed text-[#77736D] sm:text-base">
          {product.description}
        </p>

        {/* Variants */}
        {product.variants && product.variants.length > 0 && (
          <div>
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#77736D]">
              Edition / Variant:{" "}
              <span className="text-[#171717]">{selectedVariant}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((variant) => {
                const selected = selectedVariant === variant.label;
                return (
                  <button
                    key={variant.label}
                    type="button"
                    onClick={() => handleVariantChange(variant.label)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                      selected
                        ? "border-[#171717] bg-[#171717] text-white"
                        : "border-[#E9E7E1] bg-white text-[#171717] hover:border-[#171717]"
                    }`}
                  >
                    {variant.colorHex && (
                      <span
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{ backgroundColor: variant.colorHex }}
                      />
                    )}
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quantity & Actions */}
        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
          <div className="inline-flex items-center justify-between rounded-full border border-[#E9E7E1] bg-white px-2 py-1.5 sm:justify-start">
            <button
              type="button"
              disabled={isOutOfStock || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#171717] hover:bg-[#F7F5F0] disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-12 text-center text-sm font-bold text-[#171717]">
              {isOutOfStock ? 0 : quantity}
            </span>
            <button
              type="button"
              disabled={isOutOfStock || quantity >= availableStock}
              onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#171717] hover:bg-[#F7F5F0] disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToBag}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#171717] px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D] disabled:cursor-not-allowed disabled:bg-[#E9E7E1] disabled:text-[#77736D]"
          >
            <ShoppingBag className="h-4 w-4" />
            {isOutOfStock ? "Out of Stock" : "Add to Bag"}
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product._id, product.name)}
            className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-4 text-xs font-bold uppercase tracking-wider transition-colors ${
              saved
                ? "border-[#FF623D] bg-[#FF623D] text-white"
                : "border-[#E9E7E1] bg-white text-[#171717] hover:border-[#171717]"
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-white" : ""}`} />
            {saved ? "Saved" : "Wishlist"}
          </button>
        </div>

        {/* Delivery Info */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E9E7E1] bg-white p-5 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 text-xs">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF623D]" />
            <div>
              <p className="font-bold text-[#171717]">Express Dispatch</p>
              <p className="text-[#77736D]">Free above ₹999</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 text-xs">
            <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[#FF623D]" />
            <div>
              <p className="font-bold text-[#171717]">7-Day Returns</p>
              <p className="text-[#77736D]">Hassle-free pickup</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 text-xs">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF623D]" />
            <div>
              <p className="font-bold text-[#171717]">Cash on Delivery</p>
              <p className="text-[#77736D]">Pay at doorstep</p>
            </div>
          </div>
        </div>

        {/* Specifications */}
        {product.specs && product.specs.length > 0 && (
          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#171717]">
              Specifications
            </h2>
            <dl className="divide-y divide-[#E9E7E1] text-sm">
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#77736D]">{spec.label}</dt>
                  <dd className="text-right font-semibold text-[#171717]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
