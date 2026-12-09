"use client";

import { useState } from "react";
import { Heart, Minus, Plus, ShieldCheck, ShoppingCart, Truck, Wallet } from "lucide-react";
import { RatingStars } from "@/components/ui/RatingStars";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { formatCurrency } from "@/lib/pricing";
import type { ProductDTO } from "@/types";

export function ProductDetailsClient({ product }: { product: ProductDTO }) {
  const { addToCart } = useCartActions();
  const { isWishlisted, toggleWishlist } = useWishlistActions();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants?.[0]?.label ?? ""
  );
  const [quantity, setQuantity] = useState(1);

  const activeVariantObj = product.variants?.find((v) => v.label === selectedVariant);
  const availableStock = activeVariantObj
    ? Math.min(product.stock, activeVariantObj.stock)
    : product.stock;

  const isOutOfStock = availableStock <= 0;
  const wishlisted = isWishlisted(product._id);

  const handleVariantChange = (label: string) => {
    setSelectedVariant(label);
    const vObj = product.variants?.find((v) => v.label === label);
    const nextStock = vObj ? Math.min(product.stock, vObj.stock) : product.stock;
    setQuantity((q) => Math.max(1, Math.min(q, Math.max(1, nextStock))));
  };

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    await addToCart({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || "/images/products/aeropods-1.svg",
      price: product.price,
      stock: availableStock,
      variant: selectedVariant,
      quantity,
      isActive: product.isActive,
    });
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="space-y-4 lg:col-span-6">
        <div className="aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
          <img
            src={product.images[selectedImage] || product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        {product.images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setSelectedImage(idx)}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                  selectedImage === idx
                    ? "border-indigo-600 ring-2 ring-indigo-600/20"
                    : "border-slate-200 opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col space-y-6 lg:col-span-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
            <span>{product.brand}</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500">{product.category}</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500">{product.subCategory}</span>
          </div>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <RatingStars
              rating={product.rating}
              numReviews={product.numReviews}
              size="md"
            />
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                isOutOfStock
                  ? "bg-rose-100 text-rose-700"
                  : availableStock <= 10
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {isOutOfStock
                ? "Out of Stock"
                : `${availableStock} in stock`}
            </span>
          </div>
        </div>

        <div className="border-y border-slate-200 py-5">
          <div className="text-3xl font-extrabold text-slate-900">
            {formatCurrency(product.price)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Inclusive of all taxes • Cash on Delivery available
          </p>
        </div>

        <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
          {product.description}
        </p>

        {/* Variants */}
        {product.variants && product.variants.length > 0 && (
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Select Variant
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((variant) => {
                const selected = selectedVariant === variant.label;
                const variantEmpty = Math.min(product.stock, variant.stock) <= 0;
                return (
                  <button
                    key={variant.label}
                    type="button"
                    onClick={() => handleVariantChange(variant.label)}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
                      selected
                        ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                        : variantEmpty
                        ? "border-slate-200 bg-slate-100 text-slate-400"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quantity + Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              disabled={isOutOfStock || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-12 text-center text-sm font-bold text-slate-900">
              {isOutOfStock ? 0 : quantity}
            </span>
            <button
              type="button"
              disabled={isOutOfStock || quantity >= availableStock}
              onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
              aria-label="Increase quantity"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product._id, product.name)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-colors ${
              wishlisted
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-600 text-rose-600" : ""}`} />
            {wishlisted ? "Saved" : "Wishlist"}
          </button>
        </div>

        {/* Service Highlights */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
            <Wallet className="h-4 w-4 text-indigo-600 shrink-0" />
            <span>Pay on Delivery (COD)</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
            <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
            <span>Free delivery &ge; ₹999</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
            <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0" />
            <span>7-day return eligible</span>
          </div>
        </div>
      </div>
    </div>
  );
}
