import { redirect } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { CheckoutClient } from "@/components/store/CheckoutClient";
import { EmptyState } from "@/components/ui/EmptyState";
import { getSessionUser } from "@/lib/auth-helpers";
import { getUserCartService } from "@/lib/services/cart.service";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const cartItems = await getUserCartService(user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Secure Checkout
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
          Delivery &amp; Confirmation
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Add LUXORA pieces to your shopping bag before proceeding to checkout."
          actionLabel="Explore Collection"
          actionHref="/products"
        />
      ) : (
        <CheckoutClient initialCartItems={cartItems} defaultName={user.name} />
      )}
    </div>
  );
}
