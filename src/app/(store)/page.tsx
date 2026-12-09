import Link from "next/link";
import { ArrowRight, ArrowUpRight, Database, Sparkles } from "lucide-react";
import { NewsletterForm } from "@/components/store/NewsletterForm";
import { ProductCard } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";
import { LUXORA_CATEGORIES } from "@/data/categories";
import { getDiscountPercent } from "@/data/products";
import { isDatabaseConfigured } from "@/lib/mongodb";
import { formatCurrency } from "@/lib/pricing";
import { getHomeShowcaseData, slugify } from "@/lib/services/product.service";

export const revalidate = 60;

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=85";
const MANIFESTO_IMAGE =
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85";

export default async function HomePage() {
  const dbConfigured = isDatabaseConfigured();
  const { featured, newArrivals, bestSellers, categories } = await getHomeShowcaseData();

  const leadArrival = newArrivals[0];
  const sideArrivals = newArrivals.slice(1, 5);

  const displayCategories =
    categories.length > 0
      ? categories.map((cat) => {
          const staticMatch = LUXORA_CATEGORIES.find(
            (c) => c.name.toLowerCase() === cat.name.toLowerCase()
          );
          return {
            name: cat.name,
            slug: cat.slug,
            count: cat.productCount,
            image: cat.image || staticMatch?.image || "/images/product-placeholder.svg",
          };
        })
      : LUXORA_CATEGORIES.map((c) => ({
          name: c.name,
          slug: c.slug,
          count: c.subCategories.length,
          image: c.image,
        }));

  return (
    <div className="space-y-24 pb-20">
      {/* ================= HERO SECTION ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Content Column */}
          <div className="flex flex-col justify-between space-y-6 py-1 lg:col-span-6">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E7E1] bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#171717]">
                <span className="h-2 w-2 rounded-full bg-[#FF623D]" />
                Winter Editorial Collection • 2026
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#171717] sm:text-5xl lg:text-[58px] leading-[1.04]">
                Style That Speaks{" "}
                <span className="font-editorial font-normal italic text-[#FF623D]">
                  Without
                </span>{" "}
                Words.
              </h1>

              <p className="max-w-lg text-base leading-relaxed text-[#77736D]">
                Discover Your Everyday Luxury. Quietly sculpted apparel, acoustic hardware, artisanal stoneware, and botanical rituals curated for intentional living.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#171717] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D]"
                >
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-full border border-[#171717]/20 bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#171717] transition-colors hover:border-[#171717]"
                >
                  Explore
                </Link>
              </div>
            </div>

            {/* Bottom Statistics Row aligned with right hero image bottom */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 border-t border-[#E9E7E1] pt-5 max-w-md">
              <div>
                <p className="text-xl font-extrabold text-[#171717]">36+</p>
                <p className="text-xs text-[#77736D]">Curated Objects</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#171717]">COD</p>
                <p className="text-xs text-[#77736D]">Doorstep Payment</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#171717]">7-Day</p>
                <p className="text-xs text-[#77736D]">Easy Returns</p>
              </div>
            </div>
          </div>

          {/* Right Image Column stretched cleanly to match left column height */}
          <div className="relative lg:col-span-6">
            <div className="relative h-[300px] sm:h-[380px] lg:h-full lg:min-h-[400px] overflow-hidden rounded-[28px] border border-[#E9E7E1] bg-[#E9E7E1]">
              <SafeImage
                src={HERO_IMAGE}
                alt="LUXORA Editorial Luxury Storefront"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between gap-4 rounded-2xl border border-white/30 bg-[#FFFFFF]/92 p-3.5 backdrop-blur-md sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-xs">
                <div>
                  <span className="inline-block rounded-full bg-[#FF623D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    New Drop
                  </span>
                  <p className="mt-1 text-sm font-bold text-[#171717]">
                    Atelier Wool &amp; Leather
                  </p>
                  <p className="text-xs text-[#77736D]">Up to 25% off seasonal icons</p>
                </div>
                <Link
                  href="/products?filter=new"
                  aria-label="Shop New Drop"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#171717] text-white transition-colors hover:bg-[#FF623D]"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {!dbConfigured && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 rounded-3xl border border-[#FF623D]/30 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-6 w-6 shrink-0 text-[#FF623D]" />
              <div>
                <h2 className="text-sm font-bold text-[#171717]">
                  MongoDB Atlas Configuration Required
                </h2>
                <p className="mt-1 text-sm text-[#77736D]">
                  Add your <code className="font-mono font-semibold text-[#171717]">MONGODB_URI</code> to{" "}
                  <code className="font-mono font-semibold text-[#171717]">.env.local</code> and run{" "}
                  <code className="font-mono font-semibold text-[#171717]">npm run seed</code>.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= FEATURED CATEGORIES ================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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

        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {displayCategories.map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${slugify(cat.name)}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#171717]"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F5F0]">
                <SafeImage
                  src={cat.image || "/images/product-placeholder.svg"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between p-3.5">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[#171717] group-hover:text-[#FF623D] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-[#77736D]">
                    {cat.count} {cat.count === 1 ? "piece" : "pieces"}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#77736D] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF623D]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ================= TRENDING PRODUCTS ================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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
        </div>

        {featured.length > 0 ? (
          <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Sparkles}
            title="Catalog is currently empty"
            description="No products are available in the database yet."
            actionLabel="Browse Shop"
            actionHref="/products"
          />
        )}
      </section>

      {/* ================= NEW ARRIVALS (ASYMMETRIC SHOWCASE) ================= */}
      {leadArrival && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <Link
              href={`/products/${leadArrival._id}`}
              className="group relative flex min-h-[360px] sm:min-h-[440px] flex-col justify-end overflow-hidden rounded-3xl border border-[#E9E7E1] bg-[#171717] lg:col-span-6"
            >
              <SafeImage
                src={leadArrival.images[0] || "/images/product-placeholder.svg"}
                alt={leadArrival.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="relative z-10 m-4 sm:m-5 rounded-2xl bg-[#FFFFFF]/95 p-4 sm:p-6 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF623D]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Arrival Spotlight • {leadArrival.brand}
                  </span>
                  {getDiscountPercent(leadArrival.price, leadArrival.originalPrice) > 0 && (
                    <span className="rounded-full bg-[#171717] px-2.5 py-0.5 text-[10px] font-bold text-white">
                      -{getDiscountPercent(leadArrival.price, leadArrival.originalPrice)}%
                    </span>
                  )}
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
                    {leadArrival.originalPrice > leadArrival.price && (
                      <span className="text-xs text-[#77736D] line-through">
                        {formatCurrency(leadArrival.originalPrice)}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#171717] group-hover:text-[#FF623D]">
                    View Piece <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>

            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:gap-5 lg:col-span-6">
              {sideArrivals.map((item) => (
                <Link
                  key={item._id}
                  href={`/products/${item._id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white p-3 transition-all hover:-translate-y-1 hover:border-[#171717]"
                >
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-[#F7F5F0]">
                    <SafeImage
                      src={item.images[0] || "/images/product-placeholder.svg"}
                      alt={item.name}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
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
                      {item.originalPrice > item.price && (
                        <span className="text-[11px] text-[#77736D] line-through">
                          {formatCurrency(item.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= EDITORIAL PROMOTIONAL BANNER ================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-[28px] border border-[#E9E7E1] bg-[#171717] text-white lg:grid-cols-12">
          <div className="relative min-h-[340px] lg:col-span-7">
            <SafeImage
              src={MANIFESTO_IMAGE}
              alt="Less Ordinary. More You."
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center space-y-6 p-6 sm:p-12 lg:col-span-5">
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
      </section>

      {/* ================= BEST SELLERS ================= */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
                Signature Icons
              </p>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/products?sort=popularity"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF623D] transition-colors"
            >
              View Most Popular <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {bestSellers.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* ================= NEWSLETTER SECTION ================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          id="newsletter"
          className="flex flex-col items-start justify-between gap-8 rounded-[28px] border border-[#E9E7E1] bg-white p-6 sm:p-12 lg:flex-row lg:items-center"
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
      </section>
    </div>
  );
}
