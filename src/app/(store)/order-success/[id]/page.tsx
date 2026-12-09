import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, CheckCircle2, Package } from "lucide-react";
import { getSessionUser } from "@/lib/auth-helpers";
import { formatCurrency } from "@/lib/pricing";
import { getOrderByIdForActorService } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function OrderSuccessPage({ params }: { params: Params }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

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

  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-[28px] border border-[#E9E7E1] bg-white p-8 sm:p-12 text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FF623D]/15 text-[#FF623D]">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            Order Confirmed
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold text-[#171717]">
            Thank you for choosing LUXORA.
          </h1>
          <p className="mt-2 text-sm text-[#77736D]">
            Order{" "}
            <strong className="font-mono text-[#171717]">{order.orderNumber}</strong> is now queued for Cash on Delivery dispatch.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0] p-5 text-left text-sm space-y-2.5">
          <div className="flex justify-between">
            <span className="text-[#77736D]">Status</span>
            <span className="font-bold text-[#FF623D]">{order.status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#77736D]">Deliver To</span>
            <span className="font-semibold text-[#171717]">
              {order.shippingAddress.fullName}, {order.shippingAddress.city}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#77736D]">Payment</span>
            <span className="font-medium text-[#171717]">Cash on Delivery (COD)</span>
          </div>
          <div className="flex justify-between border-t border-[#E9E7E1] pt-2.5 text-base font-extrabold text-[#171717]">
            <span>Total Payable</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={`/orders/${order._id}`}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#171717] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
          >
            <Package className="h-4 w-4" />
            View Order Details
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E9E7E1] bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-[#171717] hover:border-[#171717] transition-colors"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
