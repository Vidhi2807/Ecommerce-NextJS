"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import {
  FadeInSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/LuxoraMotion";
import { NewsletterForm } from "@/components/store/NewsletterForm";
import { ProductCard } from "@/components/store/ProductCard";
import { LUXORA_CATEGORIES } from "@/data/categories";
import { getDiscountPercent } from "@/data/products";
import { formatCurrency } from "@/lib/pricing";
import { useAdminDemoStore } from "@/lib/stores/admin-demo.store";

export default function HomePage() {
  const products = useAdminDemoStore((s) => s.products).filter((p) => p.isActive);

  const trending = products.filter((p) => p.isFeatured).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 5);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  const leadArrival = newArrivals[0];
  const sideArrivals = newArrivals.slice(1, 5);

  return (
    <div className="space-y-24 pb-20">
      {/* ================= HERO SECTION ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Typography */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-7 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E7E1] bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#171717]">
              <span className="h-2 w-2 rounded-full bg-[#FF623D]" />
              Winter Editorial Collection • 2026
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#171717] sm:text-6xl lg:text-[64px] leading-[1.03]">
              Style That Speaks{" "}
              <span className="font-editorial font-normal italic text-[#FF623D]">
                Without
              </span>{" "}
              Words.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[#77736D] sm:text-lg">
              Discover Your Everyday Luxury. Quietly sculpted apparel, acoustic hardware, artisanal stoneware, and botanical rituals curated for intentional living.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#171717] px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-all hover:bg-[#FF623D]"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-full border border-[#171717]/20 bg-white px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#171717] transition-all hover:border-[#171717]"
              >
                Explore
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6 border-t border-[#E9E7E1] pt-6 max-w-md">
              <div>
                <p className="text-xl font-extrabold text-[#171717]">24+</p>
                <p className="text-xs text-[#77736D]">Curated Objects</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#171717]">4.9★</p>
                <p className="text-xs text-[#77736D]">Verified Rating</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#171717]">7-Day</p>
                <p className="text-xs text-[#77736D]">Easy Returns</p>
              </div>
            </div>
          </motion.div>

          {/* Right Editorial Lifestyle Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-[#E9E7E1] bg-[#E9E7E1]">
              <img
                src="https://images.unsplash.com/photo-1483985988635-767283718e19?auto=format&fit=crop&w=1200&q=85"
                alt="Luxora Editorial Fashion Collection"
                className="h-full w-full object-cover"
              />
              {/* Floating Promotional Label */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.5 }}
                className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-2xl border border-white/30 bg-[#FFFFFF]/92 p-4 backdrop-blur-md sm:left-6 sm:right-auto sm:max-w-xs"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#FF623D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    New Drop
                  </span>
                  <p className="mt-1.5 text-sm font-bold text-[#171717]">
                    Atelier Wool &amp; Leather
                  </p>
                  <p className="text-xs text-[#77736D]">Up to 25% off seasonal icons</p>
                </div>
                <Link
                  href="/products?filter=new"
                  aria-label="Shop New Drop"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#171717] text-white transition-colors hover:bg-[#FF623D]"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= FEATURED CATEGORIES ================= */}
      <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
              Departments
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
              Curated Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF623D] transition-colors"
          >
            All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {LUXORA_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#171717]"
            >
              <div className="aspect-[4/5] overflow-hidden bg-[#F7F5F0]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between p-3.5">
                <div>
                  <h3 className="text-sm font-bold text-[#171717] group-hover:text-[#FF623D] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-[#77736D]">
                    {cat.subCategories.length} edits
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#77736D] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF623D]" />
              </div>
            </Link>
          ))}
        </div>
      </FadeInSection>

      {/* ================= TRENDING PRODUCTS ================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInSection className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
              Most Coveted
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
              Trending Now
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF623D] transition-colors"
          >
            Shop All <ArrowRight className="h-4 w-4" />
          </Link>
        </FadeInSection>

        <StaggerGrid className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {trending.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ================= NEW ARRIVALS (ASYMMETRIC EDITORIAL SHOWCASE) ================= */}
      {leadArrival && (
        <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
                Just Landed
              </p>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/products?filter=new"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF623D]"
            >
              Explore New In <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Large Spotlight Card */}
            <Link
              href={`/products/${leadArrival.id}`}
              className="group relative flex flex-col justify-end overflow-hidden rounded-3xl border border-[#E9E7E1] bg-[#171717] min-h-[460px] lg:col-span-6"
            >
              <img
                src={leadArrival.images[0]}
                alt={leadArrival.name}
                className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="relative z-10 m-5 rounded-2xl bg-[#FFFFFF]/95 p-6 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF623D]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Arrival Spotlight • {leadArrival.brand}
                  </span>
                  <span className="rounded-full bg-[#171717] px-2.5 py-0.5 text-[10px] font-bold text-white">
                    -{getDiscountPercent(leadArrival.price, leadArrival.originalPrice)}%
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-extrabold text-[#171717]">
                  {leadArrival.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#77736D]">
                  {leadArrival.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-[#171717]">
                      {formatCurrency(leadArrival.price)}
                    </span>
                    <span className="text-xs text-[#77736D] line-through">
                      {formatCurrency(leadArrival.originalPrice)}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#171717] group-hover:text-[#FF623D]">
                    View Piece <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>

            {/* 2x2 Editorial Grid */}
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:col-span-6">
              {sideArrivals.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white p-3 transition-all hover:-translate-y-1 hover:border-[#171717]"
                >
                  <div className="aspect-square overflow-hidden rounded-xl bg-[#F7F5F0]">
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#77736D]">
                      {item.brand}
                    </p>
                    <h4 className="mt-0.5 line-clamp-1 text-sm font-bold text-[#171717] group-hover:text-[#FF623D]">
                      {item.name}
                    </h4>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-sm font-extrabold text-[#171717]">
                        {formatCurrency(item.price)}
                      </span>
                      <span className="text-[11px] text-[#77736D] line-through">
                        {formatCurrency(item.originalPrice)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </FadeInSection>
      )}

      {/* ================= EDITORIAL PROMOTIONAL BANNER ================= */}
      <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-[28px] border border-[#E9E7E1] bg-[#171717] text-white lg:grid-cols-12">
          <div className="relative min-h-[340px] lg:col-span-7">
            <img
              src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85"
              alt="Less Ordinary. More You."
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center space-y-6 p-8 sm:p-12 lg:col-span-5">
            <span className="inline-block self-start rounded-full border border-[#FF623D]/40 bg-[#FF623D]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF623D]">
              The Luxora Manifesto
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-[1.08]">
              Less Ordinary.{" "}
              <span className="font-editorial font-normal italic text-[#E9E7E1]">
                More You.
              </span>
            </h2>
            <p className="text-sm leading-relaxed text-[#E9E7E1]/75 sm:text-base">
              We partner with independent ateliers and precision labs to bring tactile, enduring objects into your wardrobe and home—without artificial markups.
            </p>
            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF623D] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#171717]"
              >
                Read Our Story
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </FadeInSection>

      {/* ================= BEST SELLERS ================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInSection className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
              Signature Icons
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/products?sort=rating"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF623D] transition-colors"
          >
            View Top Rated <ArrowRight className="h-4 w-4" />
          </Link>
        </FadeInSection>

        <StaggerGrid className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ================= NEWSLETTER SECTION ================= */}
      <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          id="newsletter"
          className="flex flex-col items-start justify-between gap-8 rounded-[28px] border border-[#E9E7E1] bg-white p-8 sm:p-12 lg:flex-row lg:items-center"
        >
          <div className="max-w-lg space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
              Private Dispatch
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#171717] sm:text-3xl">
              First access to capsule drops &amp; studio editions.
            </h2>
            <p className="text-sm text-[#77736D]">
              Thoughtful monthly dispatches only—never spam. Unsubscribe anytime.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </FadeInSection>
    </div>
  );
}
