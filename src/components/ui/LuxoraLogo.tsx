import Link from "next/link";

interface LuxoraLogoProps {
  href?: string;
  tone?: "dark" | "light";
  subtitle?: string;
  compact?: boolean;
}

export function LuxoraLogo({
  href = "/",
  tone = "dark",
  subtitle,
  compact = false,
}: LuxoraLogoProps) {
  const isLight = tone === "light";
  const wordColor = isLight ? "text-[#F7F5F0]" : "text-[#171717]";
  const subColor = isLight ? "text-[#A39E96]" : "text-[#77736D]";

  const content = (
    <span className="inline-flex items-center gap-1.5 sm:gap-2.5 shrink-0">
      <svg
        viewBox="0 0 48 48"
        className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="48"
          height="48"
          rx="14"
          fill={isLight ? "#F7F5F0" : "#171717"}
        />
        <path
          d="M15 12V31C15 33.7614 17.2386 36 20 36H33"
          stroke={isLight ? "#171717" : "#F7F5F0"}
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 15C21 12.7909 22.7909 11 25 11C27.2091 11 29 12.7909 29 15"
          stroke={isLight ? "#171717" : "#F7F5F0"}
          strokeOpacity="0.38"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M31 15L32.45 19.55L37 21L32.45 22.45L31 27L29.55 22.45L25 21L29.55 19.55L31 15Z"
          fill="#FF623D"
        />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`text-sm sm:text-lg font-extrabold tracking-[0.14em] sm:tracking-[0.22em] ${wordColor}`}
          >
            LUXORA
          </span>
          {subtitle && (
            <span
              className={`mt-1 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] ${subColor}`}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="LUXORA Home" className="inline-flex items-center">
      {content}
    </Link>
  );
}
