"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Box,
  IndianRupee,
  PackageCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { LUXORA_CATEGORY_SHARE, LUXORA_DASHBOARD_METRICS, LUXORA_SALES_SERIES } from "@/data/dashboard";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function AdminDashboardPage() {
  const products = useAdminDemoStore((s) => s.products);
  const orders = useAdminDemoStore((s) => s.orders);
  const customers = useAdminDemoStore((s) => s.customers);

  const liveOrderRevenue = orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((sum, o) => sum + o.amount, 0);

  const totalRevenueDisplay = LUXORA_DASHBOARD_METRICS.totalRevenue + liveOrderRevenue;
  const maxSales = Math.max(...LUXORA_SALES_SERIES.map((p) => p.revenue));

  const lowStockProducts = products.filter((p) => p.stock <= 10).sort((a, b) => a.stock - b.stock);
  const topSellingProducts = products.filter((p) => p.isBestSeller).slice(0, 5);

  const kpiCards = [
    {
      label: "Total Revenue",
      value: formatCurrency(totalRevenueDisplay),
      delta: LUXORA_DASHBOARD_METRICS.revenueGrowth,
      icon: IndianRupee,
    },
    {
      label: "Total Orders",
      value: String(LUXORA_DASHBOARD_METRICS.totalOrders + orders.length),
      delta: LUXORA_DASHBOARD_METRICS.ordersGrowth,
      icon: PackageCheck,
    },
    {
      label: "Total Products",
      value: String(products.length),
      delta: `${products.filter((p) => p.isActive).length} active`,
      icon: Box,
    },
    {
      label: "Total Customers",
      value: String(LUXORA_DASHBOARD_METRICS.totalCustomers + customers.length),
      delta: LUXORA_DASHBOARD_METRICS.customersGrowth,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E9E7E1] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            Executive Overview
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#171717]">
            LUXORA Operations
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/orders"
            className="rounded-full border border-[#E9E7E1] bg-white px-5 py-2.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
          >
            Manage Orders ({orders.length})
          </Link>
          <Link
            href="/admin/products"
            className="rounded-full bg-[#171717] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FF623D] transition-colors"
          >
            Manage Catalog
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0]/50 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#77736D]">{card.label}</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E9E7E1] text-[#171717]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-[#171717]">{card.value}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#FF623D]">
                <TrendingUp className="h-3.5 w-3.5" />
                {card.delta}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Revenue Bar Chart */}
        <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 lg:col-span-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#171717]">
                Monthly Sales Performance
              </h2>
              <p className="text-xs text-[#77736D]">6-month gross merchandise revenue (₹)</p>
            </div>
            <span className="rounded-full bg-[#F7F5F0] px-3 py-1 text-xs font-bold text-[#171717]">
              H2 2026
            </span>
          </div>

          <div className="flex h-56 items-end justify-between gap-3 pt-6">
            {LUXORA_SALES_SERIES.map((point, idx) => {
              const heightPercent = Math.round((point.revenue / maxSales) * 100);
              const isLatest = idx === LUXORA_SALES_SERIES.length - 1;
              return (
                <div
                  key={point.label}
                  className="group flex flex-1 flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[10px] font-bold text-[#77736D] opacity-0 transition-opacity group-hover:opacity-100">
                    ₹{Math.round(point.revenue / 1000)}k
                  </span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPercent}%` }}
                    transition={{ duration: 0.6, delay: idx * 0.06 }}
                    className={`w-full max-w-[44px] rounded-t-xl transition-colors ${
                      isLatest
                        ? "bg-[#FF623D]"
                        : "bg-[#171717] group-hover:bg-[#FF623D]"
                    }`}
                  />
                  <span className="text-xs font-bold text-[#171717]">{point.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Revenue Share */}
        <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 lg:col-span-5">
          <div className="mb-6">
            <h2 className="text-base font-extrabold text-[#171717]">
              Revenue by Category
            </h2>
            <p className="text-xs text-[#77736D]">Department contribution breakdown</p>
          </div>

          <div className="space-y-4">
            {LUXORA_CATEGORY_SHARE.map((cat) => (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#171717]">{cat.name}</span>
                  <span className="font-semibold text-[#77736D]">
                    {cat.share}% • {formatCurrency(cat.revenue)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F7F5F0]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cat.share}%` }}
                    transition={{ duration: 0.65 }}
                    className="h-full rounded-full bg-[#171717]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Tables: Recent Orders, Top Selling, Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#171717]">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#FF623D] hover:underline"
            >
              All Orders <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E9E7E1] text-[11px] font-bold uppercase text-[#77736D]">
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E7E1]">
                {orders.slice(0, 6).map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F7F5F0]/50">
                    <td className="py-3 font-mono text-xs font-bold">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="text-[#171717] hover:text-[#FF623D]"
                      >
                        {ord.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 text-xs font-medium text-[#171717]">
                      {ord.customerName}
                    </td>
                    <td className="py-3 text-xs font-bold text-[#171717]">
                      {formatCurrency(ord.amount)}
                    </td>
                    <td className="py-3">
                      <span className="rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-2.5 py-0.5 text-[10px] font-bold text-[#171717]">
                        {ord.status.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Selling & Low Stock */}
        <div className="space-y-6 lg:col-span-5">
          {/* Top-Selling Products */}
          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6">
            <h2 className="mb-4 text-base font-extrabold text-[#171717]">
              Top-Selling Pieces
            </h2>
            <div className="space-y-3">
              {topSellingProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-10 w-10 rounded-xl object-cover bg-[#F7F5F0] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#171717]">{p.name}</p>
                      <p className="text-[11px] text-[#77736D]">{p.brand}</p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#171717] shrink-0">
                    {formatCurrency(p.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Low-Stock Products */}
          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#FF623D]" />
              <h2 className="text-base font-extrabold text-[#171717]">
                Low-Stock Alerts ({lowStockProducts.length})
              </h2>
            </div>
            <div className="space-y-2.5">
              {lowStockProducts.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F5F0] px-3 py-2"
                >
                  <span className="truncate text-xs font-bold text-[#171717]">
                    {p.name}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      p.stock === 0
                        ? "bg-[#171717] text-white"
                        : "bg-[#FF623D]/15 text-[#FF623D]"
                    }`}
                  >
                    {p.stock === 0 ? "Out" : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
