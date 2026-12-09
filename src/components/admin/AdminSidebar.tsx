"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Box,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  PackageCheck,
  PlusCircle,
  Settings,
  Store,
  Users,
  X,
} from "lucide-react";
import { LuxoraLogo } from "@/components/ui/LuxoraLogo";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Box, exact: true },
  { href: "/admin/products/new", label: "Add Product", icon: PlusCircle, exact: true },
  { href: "/admin/categories", label: "Categories", icon: Layers, exact: false },
  { href: "/admin/orders", label: "Orders", icon: PackageCheck, exact: false },
  { href: "/admin/customers", label: "Customers", icon: Users, exact: false },
  { href: "/admin/messages", label: "Messages", icon: Mail, exact: false },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, exact: false },
  { href: "/admin/settings", label: "Settings", icon: Settings, exact: false },
];

export function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const clearCart = useCartStore((s) => s.clearCart);
  const setSyncedUserId = useCartStore((s) => s.setSyncedUserId);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);
  const setWishlistSyncedUserId = useWishlistStore((s) => s.setSyncedUserId);

  const handleSignOut = async () => {
    clearCart();
    setSyncedUserId(null);
    clearWishlist();
    setWishlistSyncedUserId(null);
    await signOut({ redirect: false });
    window.location.replace("/login");
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#171717] p-6 text-[#F7F5F0] overflow-y-auto">
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <LuxoraLogo href="/admin" tone="light" subtitle="Admin Studio" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-full p-1.5 text-[#77736D] hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {adminLinks.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#FF623D] text-white"
                    : "text-[#A39E96] hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
        <div className="rounded-2xl bg-white/5 p-3.5">
          <p className="truncate text-xs font-bold text-white">{adminName}</p>
          <p className="truncate text-[11px] text-[#A39E96]">{adminEmail}</p>
        </div>

        <Link
          href="/"
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-[#FF623D] hover:bg-[#FF623D]"
        >
          <Store className="h-3.5 w-3.5" />
          Storefront
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#E9E7E1] transition-colors hover:bg-white/15"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#171717] px-4 text-white lg:hidden">
        <LuxoraLogo href="/admin" tone="light" compact />
        <span className="text-xs font-bold tracking-[0.18em] uppercase text-[#F7F5F0]">
          Admin Studio
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg border border-white/15 p-2 text-white"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="relative z-10 w-72 max-w-[85vw]">{navContent}</div>
          <div
            className="flex-1 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        {navContent}
      </aside>
    </>
  );
}
