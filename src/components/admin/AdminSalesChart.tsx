"use client";

import { formatCurrency } from "@/lib/pricing";

export function AdminSalesChart({
  series,
}: {
  series: { label: string; revenue: number }[];
}) {
  const maxVal = Math.max(1, ...series.map((s) => s.revenue));

  return (
    <div className="flex h-56 items-end justify-between gap-3 pt-6">
      {series.map((point, idx) => {
        const pct = point.revenue > 0 ? Math.max(8, Math.round((point.revenue / maxVal) * 100)) : 4;
        const isLast = idx === series.length - 1;
        return (
          <div
            key={point.label}
            className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
          >
            <span className="text-[10px] font-bold text-[#77736D] opacity-0 transition-opacity group-hover:opacity-100">
              {formatCurrency(point.revenue)}
            </span>
            <div
              className={`w-full max-w-[44px] rounded-t-xl transition-all duration-300 ${
                point.revenue === 0
                  ? "bg-[#E9E7E1]"
                  : isLast
                  ? "bg-[#FF623D]"
                  : "bg-[#171717] group-hover:bg-[#FF623D]"
              }`}
              style={{ height: `${pct}%` }}
            />
            <span className="text-xs font-bold text-[#171717]">{point.label}</span>
          </div>
        );
      })}
    </div>
  );
}
