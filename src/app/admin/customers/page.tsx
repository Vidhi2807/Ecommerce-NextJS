"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function AdminCustomersPage() {
  const customers = useAdminDemoStore((s) => s.customers);
  const [search, setSearch] = useState("");

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Clientele
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Customers ({filtered.length})
        </h1>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name, email, or city..."
          className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-2.5 pl-10 pr-4 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E9E7E1] bg-[#F7F5F0] text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              <tr>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">City</th>
                <th className="px-4 py-3.5">Tier</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Lifetime Spend</th>
                <th className="px-4 py-3.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E7E1]">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-[#F7F5F0]/50">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#171717]">{cust.name}</p>
                    <p className="text-xs text-[#77736D]">{cust.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#171717]">{cust.city}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        cust.tier === "VIP"
                          ? "bg-[#FF623D] text-white"
                          : cust.tier === "Regular"
                          ? "bg-[#171717] text-white"
                          : "bg-[#F7F5F0] text-[#171717]"
                      }`}
                    >
                      {cust.tier}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-bold text-[#171717]">
                    {cust.totalOrders}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#171717]">
                    {formatCurrency(cust.totalSpent)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#77736D]">{cust.joinedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
