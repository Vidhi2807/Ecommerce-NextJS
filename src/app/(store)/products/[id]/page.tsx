"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from "lucide-react";
import { PageReveal } from "@/components/motion/LuxoraMotion";
import { ProductCard } from "@/components/store/ProductCard";
import { RatingStars } from "@/components/ui/RatingStars";
import { useToast } from "@/components/ui/Toast";
import { LUXORA_CATEGORIES } from "@/data/categories";
import { getDiscountPercent } from "@/data/products";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { showToast } = useToast();
  const { addToCart } = useCartActions();
  const { isWishlisted, toggleWishlist } = useWishlistActions();

  const products = useAdminDemoStore((s) => s.products);
  const allReviews = useAdminDemoStore((s) => s.reviews);
  const addReview = useAdminDemoStore((s) => s.addReview);

  const product = products.find((p) => p.id === id);
  if (!product) {
    notFound();
  }

  const [selectedImage, setSelectedImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants?.[0]?.label ?? ""
  );
  const [quantity, setQuantity] = useState(1);

  const [reviewName, setReviewName] = useState("");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const activeVariantObj = product.variants?.find((v) => v.label === selectedVariant);
  const availableStock = activeVariantObj
    ? Math.min(product.stock, activeVariantObj.stock)
    : product.stock;
  const outOfStock = availableStock <= 0;
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const saved = isWishlisted(product.id);

  const catObj = LUXORA_CATEGORIES.find((c) => c.name === product.category);
  const productReviews = allReviews.filter((r) => r.productId === product.id);
  const related = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.isActive &&
        (p.category === product.category || p.subCategory === product.subCategory)
    )
    .slice(0, 4);

  const handleAddToBag = () => {
    if (outOfStock) return;
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.images[0],
      price: product.price,
      stock: availableStock,
      variant: selectedVariant,
      quantity,
      isActive: product.isActive,
    });
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;
    addReview({
      productId: product.id,
      productName: product.name,
      authorName: reviewName.trim(),
      rating: reviewRating,
      title: reviewTitle.trim() || "Verified Impression",
      comment: reviewComment.trim(),
      verifiedPurchase: true,
    });
    setReviewName("");
    setReviewTitle("");
    setReviewComment("");
    setReviewRating(5);
    showToast("Review submitted to LUXORA Studio.", "success");
  };

  return (
    <PageReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-20">
      <div>
        {/* Breadcrumb */}
        <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#77736D]">
          <Link href="/" className="hover:text-[#171717]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/products" className="hover:text-[#171717]">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href={`/categories/${catObj?.slug ?? "fashion"}`}
            className="hover:text-[#171717]"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-[#171717] truncate max-w-xs">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: Gallery with Zoom */}
          <div className="space-y-4 lg:col-span-6">
            <div
              onClick={() => setIsZoomed((z) => !z)}
              className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-[28px] border border-[#E9E7E1] bg-white"
            >
              <motion.img
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name}
                animate={{ scale: isZoomed ? 1.35 : 1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-[#171717]/80 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs">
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
                    className={`h-24 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                      selectedImage === idx
                        ? "border-[#171717]"
                        : "border-[#E9E7E1] opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} angle ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details */}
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
                  numReviews={product.numReviews + productReviews.length}
                  size="md"
                />
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                    outOfStock
                      ? "bg-[#E9E7E1] text-[#77736D]"
                      : availableStock <= 8
                      ? "bg-[#FF623D]/15 text-[#FF623D]"
                      : "bg-[#171717] text-white"
                  }`}
                >
                  {outOfStock ? "Sold Out" : `${availableStock} Available`}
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

            {/* Variants / Colors */}
            {product.variants && product.variants.length > 0 && (
              <div>
                <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#77736D]">
                  Edition / Variant:{" "}
                  <span className="text-[#171717]">{selectedVariant}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v) => {
                    const active = selectedVariant === v.label;
                    return (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() => {
                          setSelectedVariant(v.label);
                          setQuantity(1);
                        }}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                          active
                            ? "border-[#171717] bg-[#171717] text-white"
                            : "border-[#E9E7E1] bg-white text-[#171717] hover:border-[#171717]"
                        }`}
                      >
                        {v.colorHex && (
                          <span
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{ backgroundColor: v.colorHex }}
                          />
                        )}
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & Action Buttons */}
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <div className="inline-flex items-center justify-between rounded-full border border-[#E9E7E1] bg-white px-2 py-1.5 sm:justify-start">
                <button
                  type="button"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#171717] hover:bg-[#F7F5F0] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold text-[#171717]">
                  {outOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= availableStock}
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#171717] hover:bg-[#F7F5F0] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToBag}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#171717] px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D] disabled:cursor-not-allowed disabled:bg-[#E9E7E1] disabled:text-[#77736D]"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? "Out of Stock" : "Add to Bag"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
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
                <Truck className="h-4 w-4 shrink-0 text-[#FF623D] mt-0.5" />
                <div>
                  <p className="font-bold text-[#171717]">Express Dispatch</p>
                  <p className="text-[#77736D]">Free above ₹999</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-xs">
                <RotateCcw className="h-4 w-4 shrink-0 text-[#FF623D] mt-0.5" />
                <div>
                  <p className="font-bold text-[#171717]">7-Day Returns</p>
                  <p className="text-[#77736D]">Hassle-free pickup</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-xs">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#FF623D] mt-0.5" />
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
                      <dd className="font-semibold text-[#171717] text-right">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="border-t border-[#E9E7E1] pt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
              Client Impressions
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#171717]">
              Customer Reviews ({productReviews.length})
            </h2>
          </div>

          <form
            onSubmit={handleSubmitReview}
            className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4"
          >
            <h3 className="text-sm font-bold text-[#171717]">Share Your Impression</h3>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= reviewRating
                        ? "fill-[#FF623D] text-[#FF623D]"
                        : "fill-[#E9E7E1] text-[#E9E7E1]"
                    }`}
                  />
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Tell us about craftsmanship, fit, or everyday feel..."
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-2.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#171717] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
            >
              Publish Review
            </button>
          </form>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {productReviews.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#E9E7E1] bg-white p-10 text-center">
              <p className="text-sm font-semibold text-[#171717]">
                No client impressions yet
              </p>
              <p className="mt-1 text-xs text-[#77736D]">
                Be the first to share your experience with this piece.
              </p>
            </div>
          ) : (
            productReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#171717]">
                      {rev.authorName}
                    </span>
                    {rev.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F5F0] px-2.5 py-0.5 text-[10px] font-bold text-[#171717]">
                        <CheckCircle2 className="h-3 w-3 text-[#FF623D]" /> Verified
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#77736D]">{rev.createdAt}</span>
                </div>

                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3.5 w-3.5 ${
                        s <= rev.rating
                          ? "fill-[#FF623D] text-[#FF623D]"
                          : "fill-[#E9E7E1] text-[#E9E7E1]"
                      }`}
                    />
                  ))}
                </div>

                <h4 className="text-sm font-bold text-[#171717]">{rev.title}</h4>
                <p className="text-sm leading-relaxed text-[#77736D]">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-[#E9E7E1] pt-14">
          <div className="mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
              Complementary Pieces
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#171717] sm:text-3xl">
              You May Also Appreciate
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </PageReveal>
  );
}
