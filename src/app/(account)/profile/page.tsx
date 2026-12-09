import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, Package, ShieldCheck, ShoppingBag, User as UserIcon } from "lucide-react";
import { ProfileEditor } from "@/components/account/ProfileEditor";
import { getSessionUser } from "@/lib/auth-helpers";
import { getUserOrdersService } from "@/lib/services/order.service";
import { getUserWishlistIdsService } from "@/lib/services/wishlist.service";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/profile");
  }

  const [orders, wishlistIds] = await Promise.all([
    getUserOrdersService(user.id),
    getUserWishlistIdsService(user.id),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Client Account
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
          My Profile
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 sm:p-8 space-y-6 lg:col-span-7">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#171717] text-white">
              <UserIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-[#171717]">{user.name}</h2>
                <span className="rounded-full bg-[#FF623D]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FF623D]">
                  {user.role}
                </span>
              </div>
              <p className="text-sm text-[#77736D]">{user.email}</p>
            </div>
          </div>

          <div className="border-t border-[#E9E7E1] pt-5">
            <ProfileEditor initialName={user.name} />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <Link
            href="/orders"
            className="flex items-center justify-between rounded-2xl border border-[#E9E7E1] bg-white p-5 transition-colors hover:border-[#171717]"
          >
            <div className="flex items-center gap-3">
              <Package className="h-5 w-5 text-[#FF623D]" />
              <div>
                <p className="text-sm font-bold text-[#171717]">My Orders</p>
                <p className="text-xs text-[#77736D]">{orders.length} orders placed</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#171717]">View &rarr;</span>
          </Link>

          <Link
            href="/wishlist"
            className="flex items-center justify-between rounded-2xl border border-[#E9E7E1] bg-white p-5 transition-colors hover:border-[#171717]"
          >
            <div className="flex items-center gap-3">
              <Heart className="h-5 w-5 text-[#FF623D]" />
              <div>
                <p className="text-sm font-bold text-[#171717]">Saved Wishlist</p>
                <p className="text-xs text-[#77736D]">{wishlistIds.length} saved pieces</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#171717]">View &rarr;</span>
          </Link>

          <Link
            href="/cart"
            className="flex items-center justify-between rounded-2xl border border-[#E9E7E1] bg-white p-5 transition-colors hover:border-[#171717]"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-5 w-5 text-[#FF623D]" />
              <div>
                <p className="text-sm font-bold text-[#171717]">Shopping Bag</p>
                <p className="text-xs text-[#77736D]">Synced across sessions</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#171717]">Open &rarr;</span>
          </Link>

          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="flex items-center justify-between rounded-2xl border border-[#171717] bg-[#171717] p-5 text-white transition-colors hover:bg-[#FF623D] hover:border-[#FF623D]"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5" />
                <div>
                  <p className="text-sm font-bold">Admin Operations Studio</p>
                  <p className="text-xs text-white/75">Manage catalog, orders &amp; revenue</p>
                </div>
              </div>
              <span className="text-xs font-bold">Open &rarr;</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
