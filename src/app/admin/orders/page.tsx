import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/pricing";
import { listAdminOrdersService } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  status?: string;
  search?: string;
  page?: string;
}>;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status ?? "PENDING";
  const search = sp.search ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await listAdminOrdersService({
    status: activeStatus,
    search,
    page,
    limit: 12,
  });

  const buildHref = (nextStatus: string, nextPage = 1) => {
    const params = new URLSearchParams();
    params.set("status", nextStatus);
    if (search) params.set("search", search);
    if (nextPage > 1) params.set("page", String(nextPage));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Fulfillment &amp; Returns
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Orders ({result.total})
        </h1>
      </div>

      <form className="flex flex-col gap-2 sm:flex-row max-w-lg">
        <input type="hidden" name="status" value={activeStatus} />
        <div className="relative w-full sm:flex-1 sm:min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search order ID or customer email..."
            className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-2.5 pl-10 pr-4 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-full bg-[#171717] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FF623D]"
        >
          Search
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {[
          "PENDING",
          "CONFIRMED",
          "SHIPPED",
          "DELIVERED",
          "RETURN_REQUESTED",
          "RETURNED",
          "RETURN_REJECTED",
          "CANCELLED",
          "REJECTED",
          "ALL",
        ].map((st) => (
          <Link
            key={st}
            href={buildHref(st, 1)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              activeStatus === st
                ? "border-[#171717] bg-[#171717] text-white"
                : "border-[#E9E7E1] bg-white text-[#77736D] hover:text-[#171717]"
            }`}
          >
            {st === "ALL" ? "All Orders" : st.replace("_", " ")}
          </Link>
        ))}
      </div>

      {/* Mobile Order Cards */}
      <div className="space-y-3 md:hidden">
        {result.orders.length === 0 ? (
          <div className="rounded-2xl border border-[#E9E7E1] bg-white px-4 py-10 text-center text-sm text-[#77736D]">
            No {activeStatus === "ALL" ? "" : activeStatus.toLowerCase().replace("_", " ")}{" "}
            orders found.{" "}
            {activeStatus !== "ALL" && (
              <Link
                href={buildHref("ALL", 1)}
                className="font-bold text-[#FF623D] hover:underline"
              >
                View all orders
              </Link>
            )}
          </div>
        ) : (
          result.orders.map((order) => {
            const customerName =
              typeof order.user === "object"
                ? order.user.name
                : order.shippingAddress.fullName;
            const customerEmail =
              typeof order.user === "object" ? order.user.email : "";

            return (
              <div
                key={order._id}
                className="rounded-2xl border border-[#E9E7E1] bg-white p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#171717]">
                    {order.orderNumber}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717]">{customerName}</p>
                  {customerEmail && (
                    <p className="truncate text-xs text-[#77736D]">{customerEmail}</p>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-[#E9E7E1] pt-3 text-xs">
                  <div className="text-[#77736D]">
                    <span>
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="mx-1.5">&bull;</span>
                    <span>{order.items.reduce((s, i) => s + i.quantity, 0)} items</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-[#171717]">
                      {formatCurrency(order.total)}
                    </span>
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="rounded-full bg-[#171717] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#FF623D] transition-colors"
                    >
                      Manage
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Orders Table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E9E7E1] bg-[#F7F5F0] text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              <tr>
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E7E1]">
              {result.orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#77736D]">
                    No {activeStatus === "ALL" ? "" : activeStatus.toLowerCase().replace("_", " ")}{" "}
                    orders found.{" "}
                    {activeStatus !== "ALL" && (
                      <Link
                        href={buildHref("ALL", 1)}
                        className="font-bold text-[#FF623D] hover:underline"
                      >
                        View all orders
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                result.orders.map((order) => {
                  const customerName =
                    typeof order.user === "object"
                      ? order.user.name
                      : order.shippingAddress.fullName;
                  const customerEmail =
                    typeof order.user === "object" ? order.user.email : "";

                  return (
                    <tr key={order._id} className="hover:bg-[#F7F5F0]/50">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#171717]">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-bold text-[#171717]">{customerName}</p>
                        {customerEmail && (
                          <p className="text-[11px] text-[#77736D]">{customerEmail}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#77736D]">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#171717]">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} items
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#171717]">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-4 py-3.5">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="rounded-full bg-[#171717] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#FF623D] transition-colors"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[#77736D]">
            Page {result.page} of {result.totalPages}
          </p>
          <div className="flex gap-2">
            <Link
              href={buildHref(activeStatus, Math.max(1, result.page - 1))}
              className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                result.page <= 1
                  ? "pointer-events-none border-[#E9E7E1] bg-[#F7F5F0] text-[#77736D]"
                  : "border-[#E9E7E1] bg-white text-[#171717]"
              }`}
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </Link>
            <Link
              href={buildHref(activeStatus, Math.min(result.totalPages, result.page + 1))}
              className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                result.page >= result.totalPages
                  ? "pointer-events-none border-[#E9E7E1] bg-[#F7F5F0] text-[#77736D]"
                  : "border-[#E9E7E1] bg-white text-[#171717]"
              }`}
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
