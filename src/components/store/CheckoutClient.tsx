"use client";

import { useState } from "react";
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

    // Clear local Zustand cart after successful server-side order creation
    clearLocalCart();
    showToast("Order placed successfully!", "success");
    router.push(`/order-success/${res.data._id}`);
    router.refresh();
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Shipping Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6 lg:col-span-7"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <MapPin className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-extrabold text-slate-900">Shipping Address</h2>
        </div>

        {serverError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Full Name
            </label>
            <input
              type="text"
              {...register("fullName")}
              placeholder="Recipient full name"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Phone Number
            </label>
            <input
              type="tel"
              {...register("phone")}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {errors.phone && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Street Address
          </label>
          <textarea
            rows={2}
            {...register("address")}
            placeholder="House/Flat no., Building, Street, Landmark"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {errors.address && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.address.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              City
            </label>
            <input
              type="text"
              {...register("city")}
              placeholder="Mumbai"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {errors.city && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.city.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              State
            </label>
            <input
              type="text"
              {...register("state")}
              placeholder="Maharashtra"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {errors.state && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.state.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Pincode
            </label>
            <input
              type="text"
              {...register("pincode")}
              placeholder="400001"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {errors.pincode && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.pincode.message}</p>
            )}
          </div>
        </div>

        {/* COD Payment Box */}
        <div className="rounded-2xl border-2 border-indigo-600 bg-indigo-50/50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Cash on Delivery (COD)</p>
                <p className="text-xs text-slate-600">
                  Pay in cash or UPI at your doorstep upon delivery.
                </p>
              </div>
            </div>
            <CheckCircle2 className="h-5 w-5 text-indigo-600 shrink-0" />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 transition-colors"
        >
          <Lock className="h-4 w-4" />
          {isSubmitting ? "Placing Order..." : `Place COD Order (${formatCurrency(total)})`}
        </button>
      </form>

      {/* Order Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Order Summary ({initialCartItems.reduce((s, i) => s + i.quantity, 0)} items)
          </h2>

          <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {initialCartItems.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg object-cover bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      Qty: {item.quantity}
                      {item.variant ? ` • ${item.variant}` : ""}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-slate-900 shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping Fee</span>
              <span className="font-semibold text-slate-900">
                {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>Total Payable (COD)</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
