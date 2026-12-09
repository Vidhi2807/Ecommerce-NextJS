import Link from "next/link";
import { Search } from "lucide-react";
import { formatCurrency } from "@/lib/pricing";
import { listAdminCustomersService } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ search?: string }>;

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const customers = await listAdminCustomersService(sp.search);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Clientele
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Registered Customers ({customers.length})
        </h1>
      </div>

      <form className="flex flex-col gap-2 sm:flex-row max-w-md">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
          <input
            type="search"
            name="search"
            defaultValue={sp.search ?? ""}
            placeholder="Search customer name or email..."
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

      {/* Mobile Customer Cards */}
      <div className="space-y-3 md:hidden">
        {customers.length === 0 ? (
          <div className="rounded-2xl border border-[#E9E7E1] bg-white px-4 py-10 text-center text-sm text-[#77736D]">
            No registered customers found yet.
          </div>
        ) : (
          customers.map((cust) => (
            <div
              key={cust._id}
              className="rounded-2xl border border-[#E9E7E1] bg-white p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-[#171717]">{cust.name}</p>
                  <p className="truncate text-xs text-[#77736D]">{cust.email}</p>
                </div>
                <span className="shrink-0 text-sm font-extrabold text-[#171717]">
                  {formatCurrency(cust.totalSpent)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#77736D]">
                <span>
                  Joined{" "}
                  {new Date(cust.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span className="font-bold text-[#171717]">{cust.orderCount} orders</span>
              </div>
              {cust.recentOrders.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-t border-[#E9E7E1] pt-2.5">
                  {cust.recentOrders.map((ord) => (
                    <Link
                      key={ord._id}
                      href={`/admin/orders/${ord._id}`}
                      className="rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#171717] hover:border-[#FF623D] hover:text-[#FF623D]"
                    >
                      {ord.orderNumber}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop Customer Table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E9E7E1] bg-[#F7F5F0] text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              <tr>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Joined</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Lifetime Spend</th>
                <th className="px-4 py-3.5">Recent Order History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E7E1]">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[#77736D]">
                    No registered customers found yet.
                  </td>
                </tr>
              ) : (
                customers.map((cust) => (
                  <tr key={cust._id} className="hover:bg-[#F7F5F0]/50">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#171717]">{cust.name}</p>
                      <p className="text-xs text-[#77736D]">{cust.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#77736D]">
                      {new Date(cust.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-[#171717]">
                      {cust.orderCount}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#171717]">
                      {formatCurrency(cust.totalSpent)}
                    </td>
                    <td className="px-4 py-3.5">
                      {cust.recentOrders.length === 0 ? (
                        <span className="text-xs text-[#77736D]">No orders</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {cust.recentOrders.map((ord) => (
                            <Link
                              key={ord._id}
                              href={`/admin/orders/${ord._id}`}
                              className="rounded-full border border-[#E9E7E1] bg-[#F7F5F0] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#171717] hover:border-[#FF623D] hover:text-[#FF623D]"
                            >
                              {ord.orderNumber}
                            </Link>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
