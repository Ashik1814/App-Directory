import { Icon } from "./Icons";
import { formatCount } from "@/lib/utils";

const STARS = (
  <>
    {["a", "b", "c", "d", "e"].map((key) => (
      <Icon key={key} name="star" size={14} filled className="shrink-0" />
    ))}
  </>
);

type RatingProps = {
  rating: number;
  count?: number;
  className?: string;
};

export function Rating({ rating, count, className }: RatingProps) {
  const value = Math.max(0, Math.min(5, Number.isFinite(rating) ? rating : 0));
  return (
    <span className={`inline-flex items-center gap-1.5 ${className ?? ""}`}>
      <span
        className="relative inline-flex leading-none"
        role="img"
        aria-label={`Rated ${value.toFixed(1)} out of 5`}
      >
        <span className="flex text-ink-700">{STARS}</span>
        <span className="absolute inset-y-0 left-0 overflow-hidden text-amber-700" style={{ width: `${(value / 5) * 100}%` }}>
          <span className="flex min-w-max">{STARS}</span>
        </span>
      </span>
      <span className="text-xs font-medium tabular-nums text-ink-200">
        {value.toFixed(1)}
        {typeof count === "number" && <span className="text-ink-500"> ({formatCount(count)})</span>}
      </span>
    </span>
  );
}
