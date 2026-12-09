"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Wallet } from "lucide-react";
import { PageReveal } from "@/components/motion/LuxoraMotion";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { showToast } = useToast();
  const orders = useAdminDemoStore((s) => s.orders);
  const updateOrderStatus = useAdminDemoStore((s) => s.updateOrderStatus);

  const order = orders.find((o) => o.id === id);
  if (!order) {
    notFound();
  }

  return (
    <PageReveal className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77736D] hover:text-[#171717]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-2xl font-extrabold text-[#171717]">
            {order.orderNumber}
          </h1>
          <span className="rounded-full bg-[#171717] px-3.5 py-1 text-xs font-bold text-white">
            {order.status.replace("_", " ")}
          </span>
        </div>
        <p className="mt-1 text-xs text-[#77736D]">Placed on {order.date}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#171717]">Items</h2>
            <div className="divide-y divide-[#E9E7E1]">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 rounded-2xl object-cover bg-[#F7F5F0]"
                    />
                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-sm font-bold text-[#171717] hover:text-[#FF623D]"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#77736D]">
                        Qty {item.quantity} • {item.variant}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#171717]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {(order.status === "PENDING" ||
            order.status === "CONFIRMED" ||
            order.status === "DELIVERED") && (
            <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-3">
              <h2 className="text-base font-extrabold text-[#171717]">Order Actions</h2>
              <div className="flex flex-wrap gap-3">
                {(order.status === "PENDING" || order.status === "CONFIRMED") && (
                  <button
                    type="button"
                    onClick={() => {
                      updateOrderStatus(order.id, "CANCELLED");
                      showToast("Order cancelled.", "info");
                    }}
                    className="rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-5 py-2.5 text-xs font-bold text-[#171717] hover:border-[#FF623D] hover:text-[#FF623D]"
                  >
                    Cancel Order
                  </button>
                )}
                {order.status === "DELIVERED" && (
                  <button
                    type="button"
                    onClick={() => {
                      updateOrderStatus(order.id, "RETURN_REQUESTED");
                      showToast("Return request submitted.", "success");
                    }}
                    className="rounded-full border border-[#FF623D] bg-[#FF623D]/10 px-5 py-2.5 text-xs font-bold text-[#FF623D] hover:bg-[#FF623D] hover:text-white transition-colors"
                  >
                    Request 7-Day Return
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#171717]">
              <MapPin className="h-4 w-4 text-[#FF623D]" />
              Delivery Details
            </div>
            <p className="text-sm font-bold text-[#171717]">{order.customerName}</p>
            <p className="text-xs text-[#77736D]">{order.city}</p>
            <p className="text-xs text-[#77736D]">{order.customerEmail}</p>
          </div>

          <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#171717]">
              <Wallet className="h-4 w-4 text-[#FF623D]" />
              Payment Summary
            </div>
            <div className="flex justify-between text-sm text-[#77736D]">
              <span>Method</span>
              <span className="font-semibold text-[#171717]">Cash on Delivery</span>
            </div>
            <div className="flex justify-between border-t border-[#E9E7E1] pt-3 text-base font-extrabold text-[#171717]">
              <span>Total</span>
              <span>{formatCurrency(order.amount)}</span>
            </div>
          </div>
        </div>
      </div>
    </PageReveal>
  );
}
