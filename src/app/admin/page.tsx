import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Box,
  CheckCircle2,
  Clock,
  IndianRupee,
  Mail,
  Package,
  RotateCcw,
  Truck,
  Users,
  XCircle,
} from "lucide-react";
import { AdminSalesChart } from "@/components/admin/AdminSalesChart";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatCurrency } from "@/lib/pricing";
import {
  getAdminDashboardStatsService,
  LOW_STOCK_THRESHOLD,
} from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStatsService();

  const kpiCards = [
    {
      label: "Net Revenue",
      value: formatCurrency(stats.revenue.allTimeNet),
      note: `Today: ${formatCurrency(stats.revenue.today)}`,
      icon: IndianRupee,
    },
    {
      label: "Total Orders",
      value: String(stats.orders.total),
      note: `${stats.orders.pending} pending review`,
      icon: Package,
    },
    {
      label: "Total Products",
      value: String(stats.catalog.totalProducts),
      note: `${stats.catalog.activeProducts} active • ${stats.catalog.totalCategories} categories`,
      icon: Box,
    },
    {
      label: "Total Customers",
      value: String(stats.catalog.totalCustomers),
      note: `${stats.messages.unread} new messages`,
      icon: Users,
    },
  ];

  const orderStatusBreakdown = [
    { label: "Pending", value: stats.orders.pending, icon: Clock },
    { label: "Confirmed", value: stats.orders.confirmed, icon: CheckCircle2 },
    { label: "Shipped", value: stats.orders.shipped, icon: Truck },
    { label: "Delivered (Completed)", value: stats.orders.delivered, icon: CheckCircle2 },
    { label: "Pending Returns", value: stats.orders.pendingReturns, icon: RotateCcw },
    { label: "Cancelled", value: stats.orders.cancelled, icon: XCircle },
    { label: "Rejected", value: stats.orders.rejected, icon: XCircle },
  ];

  return (
    <div className="space-y-8">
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
            href="/admin/messages"
            className="rounded-full border border-[#E9E7E1] bg-white px-5 py-2.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
          >
            Messages ({stats.messages.total})
          </Link>
          <Link
            href="/admin/orders?status=PENDING"
            className="rounded-full border border-[#E9E7E1] bg-white px-5 py-2.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
          >
            Pending Orders ({stats.orders.pending})
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-full bg-[#171717] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FF623D] transition-colors"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0]/60 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#77736D]">{card.label}</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E9E7E1] bg-white text-[#171717]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-[#171717]">{card.value}</p>
              <p className="mt-1 text-xs font-semibold text-[#FF623D]">{card.note}</p>
            </div>
          );
        })}
      </div>

      {/* Revenue Window Breakdown */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Today's Revenue", val: stats.revenue.today },
          { label: "Yesterday's Revenue", val: stats.revenue.yesterday },
          { label: "This Week's Revenue", val: stats.revenue.thisWeek },
          { label: "Last Week's Revenue", val: stats.revenue.lastWeek },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-[#E9E7E1] bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              {item.label}
            </p>
            <p className="mt-1.5 text-xl font-extrabold text-[#171717]">
              {formatCurrency(item.val)}
            </p>
          </div>
        ))}
      </div>

      {/* Sales Chart & Order Pipeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#171717]">
                Monthly Net Revenue
              </h2>
              <p className="text-xs text-[#77736D]">
                Aggregated from RevenueEntry (Delivered Sales minus Approved Refunds)
              </p>
            </div>
            <span className="rounded-full bg-[#F7F5F0] px-3 py-1 text-xs font-bold text-[#171717]">
              6 Months
            </span>
          </div>
          <AdminSalesChart series={stats.revenue.monthlySeries} />
        </div>

        <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 lg:col-span-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#171717]">
            Order Status Breakdown
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {orderStatusBreakdown.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl border border-[#E9E7E1] bg-[#F7F5F0]/50 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#FF623D]" />
                    <span className="truncate text-xs font-semibold text-[#171717]">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-sm font-extrabold text-[#171717]">
                    {item.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders + Recent Customers & Contact Messages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#171717]">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#FF623D] hover:underline"
            >
              Manage All <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#77736D]">
              No orders recorded yet.
            </p>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {stats.recentOrders.map((order) => {
                  const userName =
                    typeof order.user === "object"
                      ? order.user.name
                      : order.shippingAddress.fullName;
                  return (
                    <Link
                      key={order._id}
                      href={`/admin/orders/${order._id}`}
                      className="block rounded-xl border border-[#E9E7E1] bg-[#F7F5F0]/50 p-3.5 space-y-2 hover:border-[#171717]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#171717]">
                          {order.orderNumber}
                        </span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate text-[#77736D]">{userName}</span>
                        <span className="font-bold text-[#171717]">
                          {formatCurrency(order.total)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E9E7E1] text-[11px] font-bold uppercase text-[#77736D]">
                      <th className="pb-3">Order ID</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Total</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E7E1]">
                    {stats.recentOrders.map((order) => {
                      const userName =
                        typeof order.user === "object"
                          ? order.user.name
                          : order.shippingAddress.fullName;
                      return (
                        <tr key={order._id} className="hover:bg-[#F7F5F0]/50">
                          <td className="py-3 font-mono text-xs font-bold">
                            <Link
                              href={`/admin/orders/${order._id}`}
                              className="text-[#171717] hover:text-[#FF623D]"
                            >
                              {order.orderNumber}
                            </Link>
                          </td>
                          <td className="py-3 text-xs font-medium text-[#171717]">
                            {userName}
                          </td>
                          <td className="py-3 text-xs font-bold text-[#171717]">
                            {formatCurrency(order.total)}
                          </td>
                          <td className="py-3">
                            <OrderStatusBadge status={order.status} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          {/* Recent Contact Messages */}
          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#FF623D]" />
                <h2 className="text-base font-extrabold text-[#171717]">
                  Contact Messages ({stats.messages.total})
                </h2>
              </div>
              <Link
                href="/admin/messages"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF623D] hover:underline"
              >
                View All <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {stats.messages.recent.length === 0 ? (
              <p className="text-xs text-[#77736D]">No customer messages submitted yet.</p>
            ) : (
              <div className="space-y-2.5">
                {stats.messages.recent.map((msg) => (
                  <Link
                    key={msg._id}
                    href="/admin/messages"
                    className="block rounded-xl border border-[#E9E7E1] bg-[#F7F5F0]/50 p-3 hover:border-[#171717]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[#171717]">
                        {msg.name} • {msg.topic}
                      </span>
                      <span className="rounded-full bg-[#171717] px-2 py-0.5 text-[10px] font-bold text-white">
                        {msg.status}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-[#77736D]">{msg.message}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Customers */}
          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#171717]">
                Recent Customers
              </h2>
              <Link
                href="/admin/customers"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF623D] hover:underline"
              >
                All Customers <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {stats.recentCustomers.length === 0 ? (
              <p className="text-xs text-[#77736D]">No registered customers yet.</p>
            ) : (
              <div className="space-y-2.5">
                {stats.recentCustomers.map((cust) => (
                  <div
                    key={cust._id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F5F0] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#171717]">{cust.name}</p>
                      <p className="truncate text-[11px] text-[#77736D]">{cust.email}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#77736D]">
                      {new Date(cust.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low-Stock Alerts */}
          <div className="rounded-2xl border border-[#E9E7E1] bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#FF623D]" />
              <h2 className="text-base font-extrabold text-[#171717]">
                Low-Stock Alerts (&le; {LOW_STOCK_THRESHOLD})
              </h2>
            </div>
            {stats.catalog.lowStockProducts.length === 0 ? (
              <p className="text-xs text-[#77736D]">All active products are well-stocked.</p>
            ) : (
              <div className="space-y-2.5">
                {stats.catalog.lowStockProducts.map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F5F0] px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-white">
                        <SafeImage
                          src={p.images[0] || "/images/product-placeholder.svg"}
                          alt={p.name}
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </div>
                      <Link
                        href={`/admin/products/${p._id}/edit`}
                        className="truncate text-xs font-bold text-[#171717] hover:text-[#FF623D]"
                      >
                        {p.name}
                      </Link>
                    </div>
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
