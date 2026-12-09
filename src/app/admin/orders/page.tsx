"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import type { DemoOrderStatus } from "@/data/orders";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

const ALL_STATUSES: ("ALL" | DemoOrderStatus)[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "RETURN_REQUESTED",
  "RETURNED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const orders = useAdminDemoStore((s) => s.orders);
  const updateOrderStatus = useAdminDemoStore((s) => s.updateOrderStatus);

  const [statusFilter, setStatusFilter] = useState<"ALL" | DemoOrderStatus>("ALL");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (
        q &&
        !o.orderNumber.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.customerEmail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const handleStatusChange = (orderId: string, nextStatus: DemoOrderStatus) => {
    updateOrderStatus(orderId, nextStatus);
    showToast(`Order status updated to ${nextStatus.replace("_", " ")}.`, "success");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Fulfillment
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Orders ({filtered.length})
        </h1>
      </div>

      {/* Search & Status Tabs */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer name, or email..."
            className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-2.5 pl-10 pr-4 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {ALL_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                statusFilter === st
                  ? "border-[#171717] bg-[#171717] text-white"
                  : "border-[#E9E7E1] bg-white text-[#77736D] hover:text-[#171717]"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E9E7E1] bg-[#F7F5F0] text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              <tr>
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E7E1]">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-[#F7F5F0]/50">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#171717]">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-bold text-[#171717]">{order.customerName}</p>
                    <p className="text-[11px] text-[#77736D]">{order.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#77736D]">{order.date}</td>
                  <td className="px-4 py-3.5 font-bold text-[#171717]">
                    {formatCurrency(order.amount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as DemoOrderStatus)
                      }
                      aria-label={`Update status for ${order.orderNumber}`}
                      className="rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-3 py-1.5 text-xs font-bold text-[#171717] focus:border-[#171717] focus:outline-none"
                    >
                      {ALL_STATUSES.filter((s) => s !== "ALL").map((st) => (
                        <option key={st} value={st}>
                          {st.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="rounded-full bg-[#171717] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#FF623D] transition-colors"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
