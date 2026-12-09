import Link from "next/link";
import { Star } from "lucide-react";
import { DeleteAdminReviewButton } from "@/components/admin/DeleteAdminReviewButton";
import { listAdminReviewsService } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await listAdminReviewsService();

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Moderation
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
          Product Reviews ({reviews.length})
        </h1>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E9E7E1] bg-white p-12 text-center text-sm text-[#77736D]">
          No customer reviews have been published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="rounded-2xl border border-[#E9E7E1] bg-white p-6 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  {rev.product ? (
                    <Link
                      href={`/products/${rev.product._id}`}
                      className="text-xs font-bold uppercase tracking-wider text-[#FF623D] hover:underline"
                    >
                      {rev.product.name}
                    </Link>
                  ) : (
                    <span className="text-xs font-bold text-[#77736D]">
                      Removed Product
                    </span>
                  )}
                  <p className="mt-1 text-xs text-[#77736D]">
                    By <strong className="text-[#171717]">{rev.user?.name || "Customer"}</strong>{" "}
                    {rev.user?.email ? `(${rev.user.email})` : ""}
                  </p>
                </div>
                <DeleteAdminReviewButton reviewId={rev._id} />
              </div>

              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3.5 w-3.5 ${
                      s <= rev.rating
                        ? "fill-[#FF623D] text-[#FF623D]"
                        : "fill-[#E9E7E1] text-[#E9E7E1]"
                    }`}
                  />
                ))}
              </div>

              <p className="text-sm leading-relaxed text-[#171717]">{rev.comment}</p>
              <p className="text-[11px] text-[#77736D]">
                {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
