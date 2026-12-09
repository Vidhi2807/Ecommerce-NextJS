import Link from "next/link";
import { ArrowRight, Compass, Layers, Sparkles } from "lucide-react";
import { FadeInSection } from "@/components/motion/LuxoraMotion";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-20">
      <FadeInSection className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            About LUXORA
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-[#171717] sm:text-5xl leading-[1.08]">
            Objects with{" "}
            <span className="font-editorial font-normal italic text-[#FF623D]">
              quiet permanence
            </span>
            .
          </h1>
          <p className="text-base leading-relaxed text-[#77736D]">
            Founded on the belief that everyday tools and garments should age with grace, LUXORA curates tactile pieces across apparel, acoustics, leather goods, stoneware, botanicals, and daily carry.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
          >
            Explore the Collection <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-[28px] border border-[#E9E7E1] lg:col-span-6">
          <img
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85"
            alt="Luxora Design Studio"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
      </FadeInSection>

      <FadeInSection className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            icon: Compass,
            title: "Intentional Curation",
            body: "Every piece is evaluated for material honesty, repairability, and timeless form rather than fleeting seasonal noise.",
          },
          {
            icon: Layers,
            title: "Small-Batch Makers",
            body: "We collaborate directly with independent ceramicists, Italian tanneries, and acoustic workshops.",
          },
          {
            icon: Sparkles,
            title: "Seamless Ownership",
            body: "Complimentary shipping above ₹999, doorstep Cash on Delivery, and transparent 7-day returns.",
          },
        ].map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="rounded-3xl border border-[#E9E7E1] bg-white p-8 space-y-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F7F5F0] text-[#FF623D]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-extrabold text-[#171717]">{pillar.title}</h2>
              <p className="text-sm leading-relaxed text-[#77736D]">{pillar.body}</p>
            </div>
          );
        })}
      </FadeInSection>
    </div>
  );
}
