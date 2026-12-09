import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { getSessionUser } from "@/lib/auth-helpers";
import { ORDER_STATUSES } from "@/lib/order-status";
import { formatCurrency } from "@/lib/pricing";
import { getUserOrdersService } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string }>;

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/orders");
  }

  const sp = await searchParams;
  const activeStatus = sp.status || "ALL";
  const orders = await getUserOrdersService(user.id, activeStatus);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Client Account
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
          My Orders
        </h1>
        <p className="mt-1.5 text-sm text-[#77736D]">
          Track Cash on Delivery shipments, inspect status timelines, or request eligible 7-day returns.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/orders"
          className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
            activeStatus === "ALL"
              ? "border-[#171717] bg-[#171717] text-white"
              : "border-[#E9E7E1] bg-white text-[#77736D] hover:text-[#171717]"
          }`}
        >
          All
        </Link>
        {ORDER_STATUSES.map((st) => (
          <Link
            key={st}
            href={`/orders?status=${st}`}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
              activeStatus === st
                ? "border-[#FF623D] bg-[#FF623D] text-white"
                : "border-[#E9E7E1] bg-white text-[#77736D] hover:text-[#171717]"
            }`}
          >
            {st.replace("_", " ")}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description={
            activeStatus === "ALL"
              ? "You haven't placed any orders yet. Explore the LUXORA collection to begin."
              : `No orders found with status "${activeStatus.replace("_", " ")}".`
          }
          actionLabel={activeStatus === "ALL" ? "Explore Collection" : "Show All Orders"}
          actionHref={activeStatus === "ALL" ? "/products" : "/orders"}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-3xl border border-[#E9E7E1] bg-white p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E9E7E1] pb-4">
                <div className="flex flex-wrap gap-4 sm:gap-6 text-sm">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#77736D]">
                      Order ID
                    </p>
                    <p className="font-mono font-bold text-[#171717]">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#77736D]">
                      Date Placed
                    </p>
                    <p className="font-medium text-[#171717]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#77736D]">
                      Total (COD)
                    </p>
                    <p className="font-extrabold text-[#171717]">
                      {formatCurrency(order.total)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <Link
                    href={`/orders/${order._id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#171717] px-4 py-2 text-xs font-bold text-white hover:bg-[#FF623D] transition-colors"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.product}-${item.variant}-${idx}`}
                    className="flex items-center gap-3 rounded-2xl bg-[#F7F5F0] px-3.5 py-2"
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white">
                      <Image
                        src={item.image || "/images/luxora-icon.svg"}
                        alt={item.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#171717]">{item.name}</p>
                      <p className="text-[11px] text-[#77736D]">
                        Qty {item.quantity} • {formatCurrency(item.price)}
                        {item.variant ? ` • ${item.variant}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
