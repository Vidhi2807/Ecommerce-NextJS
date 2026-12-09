"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Lock, MapPin, Wallet } from "lucide-react";
import { placeOrderAction } from "@/actions/order.actions";
import { useToast } from "@/components/ui/Toast";
import { calculateOrderTotals, formatCurrency } from "@/lib/pricing";
import { useCartStore } from "@/lib/stores/cart.store";
import { checkoutSchema, type CheckoutFormInput } from "@/lib/validations/order";
import type { CartItemDTO } from "@/types";

export function CheckoutClient({
  initialCartItems,
  defaultName,
}: {
  initialCartItems: CartItemDTO[];
  defaultName: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const clearLocalCart = useCartStore((s) => s.clearCart);
  const [serverError, setServerError] = useState<string | null>(null);

  const subtotal = initialCartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const { shippingFee, total } = calculateOrderTotals(subtotal);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const onSubmit = async (data: CheckoutFormInput) => {
    setServerError(null);
    const res = await placeOrderAction(data);
    if (!res.success || !res.data) {
      setServerError(res.error || "Unable to place order.");
      return;
    }

    clearLocalCart();
    showToast("Order placed successfully!", "success");
    router.push(`/order-success/${res.data._id}`);
    router.refresh();
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-3xl border border-[#E9E7E1] bg-white p-6 sm:p-8 space-y-6 lg:col-span-7"
      >
        <div className="flex items-center gap-2.5 border-b border-[#E9E7E1] pb-4">
          <MapPin className="h-5 w-5 text-[#FF623D]" />
          <h2 className="text-lg font-extrabold text-[#171717]">Shipping Details</h2>
        </div>

        {serverError && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF623D]/40 bg-[#FF623D]/10 px-4 py-3 text-sm text-[#171717]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF623D]" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Full Name
            </label>
            <input
              type="text"
              {...register("fullName")}
              placeholder="Recipient full name"
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs font-medium text-[#FF623D]">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Phone Number
            </label>
            <input
              type="tel"
              {...register("phone")}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            {errors.phone && (
              <p className="mt-1 text-xs font-medium text-[#FF623D]">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Street Address
          </label>
          <textarea
            rows={2}
            {...register("address")}
            placeholder="House/Flat no., Building, Street, Landmark"
            className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
          />
          {errors.address && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">
              {errors.address.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              City
            </label>
            <input
              type="text"
              {...register("city")}
              placeholder="Mumbai"
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            {errors.city && (
              <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.city.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              State
            </label>
            <input
              type="text"
              {...register("state")}
              placeholder="Maharashtra"
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            {errors.state && (
              <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.state.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Pincode
            </label>
            <input
              type="text"
              {...register("pincode")}
              placeholder="400001"
              className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
            {errors.pincode && (
              <p className="mt-1 text-xs font-medium text-[#FF623D]">
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border-2 border-[#171717] bg-[#F7F5F0] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#171717] text-white">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#171717]">Cash on Delivery (COD)</p>
              <p className="text-xs text-[#77736D]">
                Pay in cash or UPI at your doorstep upon delivery.
              </p>
            </div>
          </div>
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FF623D]" />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D] disabled:opacity-50"
        >
          <Lock className="h-4 w-4" />
          {isSubmitting ? "Placing Order..." : `Place COD Order (${formatCurrency(total)})`}
        </button>
      </form>

      <div className="lg:col-span-5">
        <div className="sticky top-28 rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-[#171717]">
            Bag Summary ({initialCartItems.reduce((s, i) => s + i.quantity, 0)} items)
          </h2>

          <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {initialCartItems.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0]/60 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white">
                    <Image
                      src={item.image || "/images/luxora-icon.svg"}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#171717]">{item.name}</p>
                    <p className="text-[11px] text-[#77736D]">
                      Qty: {item.quantity}
                      {item.variant ? ` • ${item.variant}` : ""}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-[#171717]">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 border-t border-[#E9E7E1] pt-4 text-sm">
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
              <span>Total Payable (COD)</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
