"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, User, Wallet } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import type { DemoOrderStatus } from "@/data/orders";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

const STATUS_CHOICES: DemoOrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "RETURN_REQUESTED",
  "RETURNED",
  "CANCELLED",
];

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { showToast } = useToast();
  const orders = useAdminDemoStore((s) => s.orders);
  const updateOrderStatus = useAdminDemoStore((s) => s.updateOrderStatus);

  const order = orders.find((o) => o.id === id);
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/orders"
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
        <p className="mt-1 text-xs text-[#77736D]">Order Date: {order.date}</p>
      </div>

      {/* Status Update Bar */}
      <div className="rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0] p-5 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#171717]">
          Update Order Status
        </p>
        <div className="flex flex-wrap gap-2">
          {STATUS_CHOICES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                updateOrderStatus(order.id, st);
                showToast(`Order marked as ${st.replace("_", " ")}.`, "success");
              }}
              className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                order.status === st
                  ? "border-[#FF623D] bg-[#FF623D] text-white"
                  : "border-[#E9E7E1] bg-white text-[#171717] hover:border-[#171717]"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-4 lg:col-span-7">
          <h2 className="text-base font-extrabold text-[#171717]">Ordered Items</h2>
          <div className="divide-y divide-[#E9E7E1]">
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-xl object-cover bg-[#F7F5F0]"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#171717]">{item.name}</p>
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

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#171717]">
              <User className="h-4 w-4 text-[#FF623D]" /> Customer
            </div>
            <p className="text-sm font-bold text-[#171717]">{order.customerName}</p>
            <p className="text-xs text-[#77736D]">{order.customerEmail}</p>
          </div>

          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#171717]">
              <MapPin className="h-4 w-4 text-[#FF623D]" /> Destination
            </div>
            <p className="text-sm text-[#171717]">{order.city}</p>
          </div>

          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#171717]">
              <Wallet className="h-4 w-4 text-[#FF623D]" /> Amount (COD)
            </div>
            <p className="text-2xl font-extrabold text-[#171717]">
              {formatCurrency(order.amount)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
