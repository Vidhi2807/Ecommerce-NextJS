import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Wallet } from "lucide-react";
import { CustomerOrderActions } from "@/components/orders/CustomerOrderActions";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { getSessionUser } from "@/lib/auth-helpers";
import { formatCurrency } from "@/lib/pricing";
import { getOrderByIdForActorService } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function CustomerOrderDetailsPage({
  params,
}: {
  params: Params;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/orders");
  }

  const { id } = await params;
  let order = null;
  try {
    order = await getOrderByIdForActorService(
      id,
      user.id,
      user.role === "ADMIN" ? "ADMIN" : "USER"
    );
  } catch {
    notFound();
  }

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77736D] hover:text-[#171717]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Orders
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-2xl font-extrabold text-[#171717]">
            {order.orderNumber}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-xs text-[#77736D]">
          Placed on{" "}
          {new Date(order.createdAt).toLocaleString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#171717]">Order Items</h2>
            <div className="divide-y divide-[#E9E7E1]">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.product}-${item.variant}-${idx}`}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Link
                      href={`/products/${item.product}`}
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#F7F5F0]"
                    >
                      <Image
                        src={item.image || "/images/luxora-icon.svg"}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.product}`}
                        className="block truncate text-sm font-bold text-[#171717] hover:text-[#FF623D]"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#77736D]">
                        Qty: {item.quantity} &times; {formatCurrency(item.price)}
                        {item.variant ? ` • ${item.variant}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-[#171717]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#171717]">Order Actions</h2>
            <CustomerOrderActions
              orderId={order._id}
              status={order.status}
              deliveredAt={order.deliveredAt}
            />
            {order.status === "DELIVERED" && (
              <p className="text-xs text-[#77736D]">
                Visit any item page above to publish a{" "}
                <span className="font-semibold text-[#171717]">Verified Purchase</span> review.
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#171717]">Status Timeline</h2>
            <OrderTimeline history={order.statusHistory} />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-base font-extrabold text-[#171717]">
              <MapPin className="h-4 w-4 text-[#FF623D]" />
              Shipping Address
            </div>
            <div className="text-sm text-[#77736D] space-y-1">
              <p className="font-bold text-[#171717]">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
                {order.shippingAddress.pincode}
              </p>
              <p className="pt-1 font-medium text-[#171717]">
                Phone: {order.shippingAddress.phone}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-extrabold text-[#171717]">
              <Wallet className="h-4 w-4 text-[#FF623D]" />
              Payment &amp; Summary
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#77736D]">
                <span>Payment Method</span>
                <span className="font-semibold text-[#171717]">Cash on Delivery</span>
              </div>
              <div className="flex justify-between text-[#77736D]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#171717]">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#77736D]">
                <span>Shipping</span>
                <span className="font-semibold text-[#171717]">
                  {order.shippingFee === 0
                    ? "Complimentary"
                    : formatCurrency(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E9E7E1] pt-3 text-base font-extrabold text-[#171717]">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
