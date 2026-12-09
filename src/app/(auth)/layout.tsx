import { LuxoraLogo } from "@/components/ui/LuxoraLogo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F7F5F0] lg:grid-cols-12">
      {/* Left Editorial Visual */}
      <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden bg-[#171717] p-12 text-white">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
          alt="LUXORA Studio"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="relative z-10">
          <LuxoraLogo href="/" tone="light" subtitle="Everyday Luxury" />
        </div>

        <div className="relative z-10 space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            Private Studio Access
          </p>
          <h2 className="text-4xl font-extrabold leading-tight">
            Discover Your{" "}
            <span className="font-editorial font-normal italic text-[#E9E7E1]">
              Everyday Luxury.
            </span>
          </h2>
          <p className="max-w-sm text-sm text-[#E9E7E1]/80">
            Access synced bags across devices, saved wishlists, and real-time order tracking.
          </p>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex justify-center lg:hidden">
            <LuxoraLogo href="/" tone="dark" subtitle="Everyday Luxury" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
