"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { PageReveal } from "@/components/motion/LuxoraMotion";
import { EmptyState } from "@/components/ui/EmptyState";
import type { DemoOrderStatus } from "@/data/orders";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

const STATUS_FILTERS: ("ALL" | DemoOrderStatus)[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "RETURN_REQUESTED",
  "CANCELLED",
];

export default function MyOrdersPage() {
  const orders = useAdminDemoStore((s) => s.orders);
  const [filter, setFilter] = useState<"ALL" | DemoOrderStatus>("ALL");

  const visibleOrders =
    filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  return (
    <PageReveal className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Client Account
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
          My Orders
        </h1>
        <p className="mt-1.5 text-sm text-[#77736D]">
          Track shipments, review order details, and manage returns.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
              filter === st
                ? "border-[#171717] bg-[#171717] text-white"
                : "border-[#E9E7E1] bg-white text-[#77736D] hover:text-[#171717]"
            }`}
          >
            {st.replace("_", " ")}
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders in this status"
          description="Try selecting another status filter or continue exploring our collection."
          actionLabel="Explore Shop"
          actionHref="/products"
        />
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E9E7E1] pb-4">
                <div className="flex flex-wrap gap-6 text-sm">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#77736D]">
                      Order ID
                    </p>
                    <p className="font-mono font-bold text-[#171717]">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#77736D]">
                      Date
                    </p>
                    <p className="font-medium text-[#171717]">{order.date}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#77736D]">
                      Total
                    </p>
                    <p className="font-extrabold text-[#171717]">
                      {formatCurrency(order.amount)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#F7F5F0] border border-[#E9E7E1] px-3 py-1 text-[11px] font-bold text-[#171717]">
                    {order.status.replace("_", " ")}
                  </span>
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#171717] px-4 py-2 text-xs font-bold text-white hover:bg-[#FF623D] transition-colors"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-center gap-3 rounded-2xl bg-[#F7F5F0] px-3.5 py-2"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-11 w-11 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#171717]">{item.name}</p>
                      <p className="text-[11px] text-[#77736D]">
                        Qty {item.quantity} • {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageReveal>
  );
}
