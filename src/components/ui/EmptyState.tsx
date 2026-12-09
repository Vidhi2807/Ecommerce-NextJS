import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E9E7E1] bg-white px-6 py-16 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F5F0] text-[#171717]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-xl font-bold tracking-tight text-[#171717]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#77736D]">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-7 inline-flex items-center justify-center rounded-full bg-[#171717] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF623D]"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
