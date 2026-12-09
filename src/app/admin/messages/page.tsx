import Link from "next/link";
import { Mail } from "lucide-react";
import { AdminMessageStatusSelect } from "@/components/admin/AdminMessageStatusSelect";
import { listContactMessagesService } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string }>;

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || "ALL";
  const messages = await listContactMessagesService(activeStatus);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Client Concierge
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Contact Messages ({messages.length})
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", "NEW", "READ", "RESOLVED"].map((st) => (
          <Link
            key={st}
            href={st === "ALL" ? "/admin/messages" : `/admin/messages?status=${st}`}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
              activeStatus === st
                ? "border-[#171717] bg-[#171717] text-white"
                : "border-[#E9E7E1] bg-white text-[#77736D] hover:text-[#171717]"
            }`}
          >
            {st}
          </Link>
        ))}
      </div>

      {messages.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E9E7E1] bg-white p-12 text-center space-y-2">
          <Mail className="mx-auto h-7 w-7 text-[#77736D]" />
          <p className="text-sm font-bold text-[#171717]">No contact messages</p>
          <p className="text-xs text-[#77736D]">
            Inquiries submitted from the storefront Contact page appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg._id}
              className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-[#171717]">
                      {msg.name}
                    </span>
                    <span className="rounded-full bg-[#F7F5F0] px-2.5 py-0.5 text-[11px] font-bold text-[#FF623D]">
                      {msg.topic}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#77736D]">
                    {msg.email} •{" "}
                    {new Date(msg.createdAt).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <AdminMessageStatusSelect
                  messageId={msg._id}
                  currentStatus={msg.status}
                />
              </div>

              <p className="text-sm leading-relaxed text-[#171717]">{msg.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
