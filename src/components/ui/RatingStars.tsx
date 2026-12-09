import { Star } from "lucide-react";

export function RatingStars({
  rating,
  numReviews,
  size = "sm",
}: {
  rating: number;
  numReviews?: number;
  size?: "sm" | "md";
}) {
  const iconSize = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const rounded = Math.round(rating * 2) / 2;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rounded >= star;
          const half = !filled && rounded >= star - 0.5;
          return (
            <Star
              key={star}
              className={`${iconSize} ${
                filled
                  ? "fill-[#FF623D] text-[#FF623D]"
                  : half
                  ? "fill-[#FF623D]/40 text-[#FF623D]"
                  : "fill-[#E9E7E1] text-[#E9E7E1]"
              }`}
            />
          );
        })}
      </div>
      <span className="text-xs font-semibold text-[#171717]">
        {rating > 0 ? rating.toFixed(1) : "New"}
      </span>
      {typeof numReviews === "number" && (
        <span className="text-xs text-[#77736D]">({numReviews})</span>
      )}
    </div>
  );
}
