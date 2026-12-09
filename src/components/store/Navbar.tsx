"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  ChevronRight,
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = status === "authenticated" && Boolean(session?.user);
  const cartCount = isHydrated ? totalCount : 0;
  const wishlistCount = isHydrated ? productIds.length : 0;

  useEffect(() => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileMenuOpen]);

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
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      clearCart();
      setSyncedUserId(null);
      clearWishlist();
      setWishlistSyncedUserId(null);
      setProfileMenuOpen(false);
      setMobileOpen(false);
      await signOut({ redirect: false });
      window.location.replace("/login");
    } catch {
      window.location.replace("/login");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E9E7E1] bg-[#F7F5F0]/92 backdrop-blur-md">
      <div className="bg-[#171717] px-3 py-1.5 text-center text-[10px] sm:px-4 sm:text-[11px] font-medium tracking-[0.12em] sm:tracking-[0.16em] text-[#F7F5F0] uppercase">
        Discover Your Everyday Luxury • Complimentary Shipping Above ₹999
      </div>

      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <LuxoraLogo href="/" tone="dark" />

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

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1]"
          >
            <Search className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative hidden min-[400px]:flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1]"
          >
            <Heart className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute right-0.5 top-0.5 sm:right-1 sm:top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF623D] px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {isAuthenticated && session?.user ? (
            <div className="sm:relative" ref={profileDropdownRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-label="Account menu"
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                title={session.user.name || session.user.email || "Account"}
                className={`relative flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1] ${
                  profileMenuOpen ? "bg-[#E9E7E1]" : ""
                }`}
              >
                <User className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
                <span className="absolute right-1 top-1 sm:right-2 sm:top-2 h-2 w-2 rounded-full bg-[#FF623D] ring-2 ring-[#F7F5F0]" />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account options"
                  className="absolute inset-x-3 top-full mt-1 z-50 sm:inset-x-auto sm:right-0 sm:mt-2.5 sm:w-64 origin-top-right rounded-2xl border border-[#E9E7E1] bg-white p-2 shadow-[0_18px_40px_-15px_rgba(23,23,23,0.18)]"
                >
                  <div className="mb-1 border-b border-[#E9E7E1] px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-[#171717]">
                      {session.user.name || "LUXORA Member"}
                    </p>
                    <p className="truncate text-xs text-[#77736D]">
                      {session.user.email}
                    </p>
                  </div>

                  <div className="space-y-0.5 py-1">
                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-[#171717] transition-colors hover:bg-[#F7F5F0] hover:text-[#FF623D]"
                    >
                      <span className="flex items-center gap-2.5">
                        <User className="h-4 w-4 text-[#77736D]" />
                        My Profile
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-[#77736D]" />
                    </Link>

                    <Link
                      href="/orders"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-[#171717] transition-colors hover:bg-[#F7F5F0] hover:text-[#FF623D]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Package className="h-4 w-4 text-[#77736D]" />
                        My Orders
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-[#77736D]" />
                    </Link>

                    <Link
                      href="/wishlist"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-[#171717] transition-colors hover:bg-[#F7F5F0] hover:text-[#FF623D]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="h-4 w-4 text-[#77736D]" />
                        Wishlist
                      </span>
                      {wishlistCount > 0 ? (
                        <span className="rounded-full bg-[#F7F5F0] px-2 py-0.5 text-[11px] font-bold text-[#171717]">
                          {wishlistCount}
                        </span>
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-[#77736D]" />
                      )}
                    </Link>

                    {session.user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#F7F5F0] hover:text-[#FF623D]"
                      >
                        <span className="flex items-center gap-2.5">
                          <ShieldCheck className="h-4 w-4 text-[#FF623D]" />
                          Admin Dashboard
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-[#77736D]" />
                      </Link>
                    )}
                  </div>

                  <div className="mt-1 border-t border-[#E9E7E1] pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#FF623D] transition-colors hover:bg-[#FF623D]/10 disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {isLoggingOut ? "Signing out..." : "Logout"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              aria-label="Sign in"
              title="Sign in"
              className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#171717] transition-colors hover:bg-[#E9E7E1]"
            >
              <User className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
            </Link>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Shopping Bag"
            className="relative inline-flex h-8 sm:h-10 items-center gap-1 sm:gap-2 rounded-full bg-[#171717] px-2 sm:px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#FF623D]"
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline uppercase tracking-wider">Bag</span>
            <span className="flex h-4 min-w-4 sm:h-5 sm:min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] sm:text-[11px] font-extrabold text-[#171717]">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#E9E7E1] bg-white text-[#171717] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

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
              placeholder="Search shirts, headphones, ceramic vases, leather..."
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
            {isAuthenticated && session?.user && (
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
                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F7F5F0]"
                >
                  Wishlist
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#FF623D] hover:bg-[#F7F5F0]"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </>
            )}
          </div>

          {isAuthenticated && session?.user ? (
            <div className="flex items-center justify-between gap-3 border-t border-[#E9E7E1] pt-4">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#171717]">
                  {session.user.name || "LUXORA Member"}
                </p>
                <p className="truncate text-[11px] text-[#77736D]">
                  {session.user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="shrink-0 rounded-full bg-[#171717] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#FF623D] disabled:opacity-50"
              >
                {isLoggingOut ? "Signing out..." : "Logout"}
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
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
