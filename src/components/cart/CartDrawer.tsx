"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import { calculateOrderTotals, formatCurrency, FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    subtotal,
    totalCount,
    updateQuantity,
    removeFromCart,
  } = useCartActions();

  const { shippingFee, total } = calculateOrderTotals(subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#171717]/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E9E7E1] bg-[#FFFFFF] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E9E7E1] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#171717]" />
                <h2 className="text-base font-bold tracking-tight text-[#171717]">
                  Your Bag <span className="text-[#77736D] font-medium">({totalCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E9E7E1] text-[#171717] transition-colors hover:bg-[#F7F5F0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="border-b border-[#E9E7E1] bg-[#F7F5F0] px-6 py-3.5">
              <p className="text-xs font-medium text-[#171717]">
                {subtotal >= FREE_SHIPPING_THRESHOLD ? (
                  <span>Complimentary express delivery unlocked.</span>
                ) : (
                  <span>
                    Add{" "}
                    <strong className="font-bold text-[#FF623D]">
                      {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)}
                    </strong>{" "}
                    more for complimentary express shipping.
                  </span>
                )}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E9E7E1]">
                <div
                  className="h-full rounded-full bg-[#FF623D] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F5F0] text-[#77736D]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="text-base font-semibold text-[#171717]">Your bag is empty</p>
                  <p className="mt-1 max-w-xs text-xs text-[#77736D]">
                    Explore our curated pieces across fashion, electronics, and home living.
                  </p>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#FF623D]"
                  >
                    Shop Collection
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variant}`}
                      className="flex gap-4 rounded-2xl border border-[#E9E7E1] bg-[#FFFFFF] p-3"
                    >
                      <Link
                        href={`/products/${item.productId}`}
                        onClick={closeDrawer}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F7F5F0]"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/products/${item.productId}`}
                              onClick={closeDrawer}
                              className="line-clamp-1 text-sm font-semibold text-[#171717] hover:text-[#FF623D]"
                            >
                              {item.name}
                            </Link>
                            {item.variant && (
                              <p className="mt-0.5 text-xs text-[#77736D]">{item.variant}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.variant)}
                            className="text-[#77736D] hover:text-[#FF623D] transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-1 py-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.variant, item.quantity - 1)
                              }
                              className="flex h-6 w-6 items-center justify-center rounded-full text-[#171717] hover:bg-white"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-[#171717]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= item.stock}
                              onClick={() =>
                                updateQuantity(item.productId, item.variant, item.quantity + 1)
                              }
                              className="flex h-6 w-6 items-center justify-center rounded-full text-[#171717] hover:bg-white disabled:opacity-40"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-[#171717]">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#E9E7E1] bg-[#F7F5F0] px-6 py-5 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#77736D]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#171717]">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#77736D]">
                    <span>Shipping</span>
                    <span className="font-medium text-[#171717]">
                      {shippingFee === 0 ? "Complimentary" : formatCurrency(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E9E7E1] pt-2.5 text-base font-bold text-[#171717]">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="flex items-center justify-center rounded-full border border-[#171717] bg-white py-3 text-xs font-bold uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9E7E1]"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-[#171717] py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF623D]"
                  >
                    Checkout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
