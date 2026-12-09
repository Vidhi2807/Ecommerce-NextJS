import Link from "next/link";
import { Instagram, Globe, Mail, ArrowUpRight } from "lucide-react";
import { LuxoraLogo } from "@/components/ui/LuxoraLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#E9E7E1] bg-[#171717] text-[#F7F5F0]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <LuxoraLogo href="/" tone="light" />
            <p className="font-editorial text-lg italic text-[#E9E7E1]">
              Discover Your Everyday Luxury.
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#A39E96]">
              Curated objects across fashion, precision acoustics, fine accessories, botanical care, and architectural homewares—crafted for enduring daily rituals.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#newsletter"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#E9E7E1] transition-colors hover:border-[#FF623D] hover:bg-[#FF623D] hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <Link
                href="/about"
                aria-label="About Luxora"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#E9E7E1] transition-colors hover:border-[#FF623D] hover:bg-[#FF623D] hover:text-white"
              >
                <Globe className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                aria-label="Contact Concierge"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#E9E7E1] transition-colors hover:border-[#FF623D] hover:bg-[#FF623D] hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#77736D]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E9E7E1]">
              <li>
                <Link href="/" className="hover:text-[#FF623D] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-[#FF623D] transition-colors">
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-[#FF623D] transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/products?filter=new"
                  className="hover:text-[#FF623D] transition-colors"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FF623D] transition-colors">
                  About Luxora
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#77736D]">
              Support &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E9E7E1]">
              <li>
                <Link href="/orders" className="hover:text-[#FF623D] transition-colors">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-[#FF623D] transition-colors">
                  My Profile
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#FF623D] transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FF623D] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#FF623D] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#77736D]">
              Concierge &amp; Studio
            </h3>
            <p className="text-sm text-[#E9E7E1]">
              Mon – Sat • 10:00 AM to 7:00 PM IST
            </p>
            <p className="text-xs text-[#A39E96]">
              Kala Ghoda Design District, Fort, Mumbai 400001
            </p>
            <Link
              href="/contact"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#FF623D] hover:bg-[#FF623D]"
            >
              Contact Concierge
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#77736D] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} LUXORA Studio Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
            <span>•</span>
            <span>Cash on Delivery &amp; 7-Day Returns</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
