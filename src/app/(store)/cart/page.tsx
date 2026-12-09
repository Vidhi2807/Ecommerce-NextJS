"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Wallet } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useCartActions } from "@/hooks/useCartActions";
import { calculateOrderTotals, formatCurrency, FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";

export default function CartPage() {
  const { status } = useSession();
  const {
    items,
    isHydrated,
    isSyncing,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCartActions();

  const { shippingFee, total } = calculateOrderTotals(subtotal);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  if (!isHydrated || isSyncing) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-72 animate-pulse rounded-3xl bg-[#E9E7E1]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-3 border-b border-[#E9E7E1] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            Shopping Bag
          </p>
          <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
            Your Selection
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#E9E7E1] bg-white px-4 py-2 text-xs font-bold text-[#77736D] transition-colors hover:border-[#171717] hover:text-[#171717]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Bag
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping bag is empty"
          description="Explore our curated collections across fashion, electronics, accessories, and home living. Guest bags sync automatically when you sign in."
          actionLabel="Explore Collection"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex flex-col gap-4 rounded-3xl border border-[#E9E7E1] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <Link
                    href={`/products/${item.productId}`}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F7F5F0]"
                  >
                    <Image
                      src={item.image || "/images/luxora-icon.svg"}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="line-clamp-2 text-base font-bold text-[#171717] hover:text-[#FF623D]"
                    >
                      {item.name}
                    </Link>
                    {item.variant && (
                      <p className="text-xs text-[#77736D]">
                        Edition:{" "}
                        <span className="font-semibold text-[#171717]">{item.variant}</span>
                      </p>
                    )}
                    <p className="text-sm font-extrabold text-[#171717]">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-[#E9E7E1] bg-[#F7F5F0] p-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.variant, item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#171717] hover:bg-white"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold text-[#171717]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        updateQuantity(item.productId, item.variant, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#171717] hover:bg-white disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="min-w-[80px] sm:min-w-[96px] text-right">
                    <p className="text-sm font-extrabold text-[#171717]">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                    <p className="text-[11px] text-[#77736D]">{item.stock} in stock</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.variant)}
                    aria-label="Remove item"
                    className="rounded-full p-2 text-[#77736D] transition-colors hover:bg-[#F7F5F0] hover:text-[#FF623D]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl border border-[#E9E7E1] bg-white p-7 space-y-5">
              <h2 className="text-lg font-extrabold text-[#171717]">Order Summary</h2>

              {freeShippingRemaining > 0 ? (
                <div className="rounded-2xl bg-[#F7F5F0] px-4 py-3 text-xs text-[#171717]">
                  Add{" "}
                  <strong className="text-[#FF623D]">
                    {formatCurrency(freeShippingRemaining)}
                  </strong>{" "}
                  more for complimentary express delivery.
                </div>
              ) : (
                <div className="rounded-2xl bg-[#171717] px-4 py-3 text-xs font-semibold text-[#F7F5F0]">
                  Complimentary express delivery unlocked.
                </div>
              )}

              <div className="space-y-3 border-t border-[#E9E7E1] pt-4 text-sm">
                <div className="flex justify-between text-[#77736D]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#171717]">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#77736D]">
                  <span>Shipping</span>
                  <span className="font-semibold text-[#171717]">
                    {shippingFee === 0 ? "Complimentary" : formatCurrency(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E9E7E1] pt-3 text-base font-extrabold text-[#171717]">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-xs font-medium text-[#77736D]">
                <Wallet className="h-4 w-4 shrink-0 text-[#FF623D]" />
                <span>Cash on Delivery (COD) only</span>
              </div>

              {status === "authenticated" ? (
                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D]"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <div className="space-y-2.5">
                  <Link
                    href="/login?callbackUrl=/checkout"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D]"
                  >
                    Sign In to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <p className="text-center text-xs text-[#77736D]">
                    Your bag automatically merges with your account on sign in.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
