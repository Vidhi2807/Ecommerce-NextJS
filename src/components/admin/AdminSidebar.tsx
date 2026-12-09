"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Box,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PackageCheck,
  Settings,
  Store,
  Users,
  X,
} from "lucide-react";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Box, exact: false },
  { href: "/admin/orders", label: "Orders", icon: PackageCheck, exact: false },
  { href: "/admin/customers", label: "Customers", icon: Users, exact: false },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, exact: false },
  { href: "/admin/settings", label: "Settings", icon: Settings, exact: false },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#171717] p-6 text-[#F7F5F0]">
      <div className="space-y-9">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF623D] text-xs font-black text-white">
              L
            </span>
            <div>
              <span className="block text-sm font-extrabold tracking-[0.2em] text-white leading-none">
                LUXORA
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#77736D]">
                Admin Studio
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-full p-1.5 text-[#77736D] hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5">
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
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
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

      <div className="space-y-3 border-t border-white/10 pt-5">
        <div className="rounded-2xl bg-white/5 p-3.5">
          <p className="text-xs font-bold text-white">Studio Director</p>
          <p className="text-[11px] text-[#77736D]">concierge@luxora.studio</p>
        </div>

        <Link
          href="/"
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-[#FF623D] hover:bg-[#FF623D]"
        >
          <Store className="h-3.5 w-3.5" />
          Storefront
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#171717] px-4 text-white lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 text-xs font-extrabold tracking-[0.2em]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF623D] text-[10px] font-black">
            L
          </span>
          LUXORA ADMIN
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg border border-white/15 p-2 text-white"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="relative z-10 w-72 max-w-[85vw]"
            >
              {navContent}
            </motion.div>
            <div
              className="flex-1 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Fixed Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        {navContent}
      </aside>
    </>
  );
}
