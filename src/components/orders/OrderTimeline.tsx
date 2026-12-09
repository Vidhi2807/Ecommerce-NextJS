import { ORDER_STATUS_META } from "@/lib/order-status";
import type { StatusHistoryEntryDTO } from "@/types";

export function OrderTimeline({ history }: { history: StatusHistoryEntryDTO[] }) {
  if (!history || history.length === 0) return null;

  return (
    <div className="space-y-4">
      {history.map((entry, idx) => {
        const meta = ORDER_STATUS_META[entry.status];
        const isLast = idx === history.length - 1;
        return (
          <div key={`${entry.status}-${entry.timestamp}-${idx}`} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`mt-1 h-3.5 w-3.5 rounded-full border-2 ${
                  isLast
                    ? "border-indigo-600 bg-indigo-600"
                    : "border-slate-300 bg-white"
                }`}
              />
              {!isLast && <div className="my-1 w-0.5 flex-1 bg-slate-200" />}
            </div>
            <div className="pb-4 min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  {meta?.label ?? entry.status}
                </p>
                <span className="text-xs text-slate-400">
                  {new Date(entry.timestamp).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              {entry.reason && (
                <p className="mt-1 text-xs text-slate-600">{entry.reason}</p>
              )}
              {entry.actorRole && (
                <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  By {entry.actorRole}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
