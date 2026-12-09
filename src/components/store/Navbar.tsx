"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { LuxoraLogo } from "@/components/ui/LuxoraLogo";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();

  const { totalCount, isHydrated, openDrawer } = useCartActions();
  const { productIds } = useWishlistActions();

  const clearCart = useCartStore((s) => s.clearCart);
  const setSyncedUserId = useCartStore((s) => s.setSyncedUserId);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);
  const setWishlistSyncedUserId = useWishlistStore((s) => s.setSyncedUserId);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = isHydrated ? totalCount : 0;
  const wishlistCount = isHydrated ? productIds.length : 0;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Shop" },
    { href: "/categories", label: "Categories" },
    { href: "/products?filter=new", label: "New Arrivals" },
    { href: "/about", label: "About" },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  const handleLogout = async () => {
    clearCart();
    setSyncedUserId(null);
    clearWishlist();
    setWishlistSyncedUserId(null);
    setMobileOpen(false);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E9E7E1] bg-[#F7F5F0]/92 backdrop-blur-md">
      {/* Editorial Announcement Strip */}
      <div className="bg-[#171717] px-4 py-1.5 text-center text-[11px] font-medium tracking-[0.16em] text-[#F7F5F0] uppercase">
        Discover Your Everyday Luxury • Complimentary Shipping Above ₹999
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <LuxoraLogo href="/" tone="dark" />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : link.href === "/products"
                ? pathname === "/products"
                : pathname.startsWith(link.href.split("?")[0]);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`relative text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active ? "text-[#171717]" : "text-[#77736D] hover:text-[#171717]"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute -bottom-1.5 left-0 h-0.5 w-full rounded-full bg-[#FF623D]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Icon Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1]"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1]"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF623D] px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {status === "authenticated" && session?.user ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <Link
                href="/profile"
                aria-label="Profile"
                title={session.user.name}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1]"
              >
                <User className="h-[18px] w-[18px]" />
              </Link>
              <Link
                href="/orders"
                aria-label="My Orders"
                title="My Orders"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1]"
              >
                <Package className="h-[18px] w-[18px]" />
              </Link>
              {session.user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  title="Admin Studio"
                  className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#E9E7E1] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#171717] transition-colors hover:border-[#171717]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF623D]" />
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Sign out"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#77736D] transition-colors hover:bg-[#E9E7E1] hover:text-[#FF623D]"
              >
                <LogOut className="h-[18px] w-[18px]" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              aria-label="Sign in"
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1]"
            >
              <User className="h-[18px] w-[18px]" />
            </Link>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Shopping Bag"
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-[#171717] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#FF623D]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline uppercase tracking-wider">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-extrabold text-[#171717]">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E9E7E1] bg-white text-[#171717] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E9E7E1] bg-white">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3.5 sm:px-6"
          >
            <Search className="h-4 w-4 shrink-0 text-[#77736D]" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search wool coats, ANC headphones, stoneware, leather..."
              className="flex-1 bg-transparent text-sm text-[#171717] placeholder:text-[#77736D] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#171717] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1.5 text-[#77736D] hover:text-[#171717]"
              aria-label="Close search"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E9E7E1] bg-white px-4 py-5 lg:hidden space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search LUXORA..."
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-2.5 pl-10 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
            />
          </form>

          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F7F5F0]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F7F5F0]"
            >
              Contact
            </Link>
            {status === "authenticated" && session?.user && (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F7F5F0]"
                >
                  My Profile
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F7F5F0]"
                >
                  My Orders
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#FF623D] hover:bg-[#F7F5F0]"
                  >
                    Admin Studio
                  </Link>
                )}
              </>
            )}
          </div>

          {status === "authenticated" && session?.user ? (
            <div className="flex items-center justify-between border-t border-[#E9E7E1] pt-4">
              <span className="truncate text-xs font-medium text-[#77736D]">
                {session.user.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-[#171717] px-4 py-2 text-xs font-bold text-white"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 border-t border-[#E9E7E1] pt-4">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-[#E9E7E1] py-2.5 text-center text-xs font-bold uppercase tracking-wider text-[#171717]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="rounded-full bg-[#171717] py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white"
              >
                Join Luxora
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
