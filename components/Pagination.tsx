import Link from "next/link";
import { Icon } from "./Icons";
import { buildCatalogUrl } from "@/lib/utils";
import type { SortKey, ViewMode } from "@/lib/types";

type PaginationProps = {
  page: number;
  totalPages: number;
  basePath: string;
  sort: SortKey;
  view: ViewMode;
  category: string | null;
};

function pageNumbers(current: number, total: number): Array<number | "gap"> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const candidates = new Set([1, 2, total - 1, total, current - 1, current, current + 1]);
  const sorted = [...candidates].filter((value) => value >= 1 && value <= total).sort((a, b) => a - b);
  const result: Array<number | "gap"> = [];
  let previous = 0;
  for (const value of sorted) {
    if (value - previous > 1) result.push("gap");
    result.push(value);
    previous = value;
  }
  return result;
}

export function Pagination({ page, totalPages, basePath, sort, view, category }: PaginationProps) {
  if (totalPages <= 1) return null;
  const link = (target: number) => buildCatalogUrl(basePath, { sort, view, category, page: target });
  const buttonClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-medium backdrop-blur-lg transition";
  const linkClass = "border-white/[55] bg-white/[45] text-ink-100 hover:border-white/80 hover:text-ink-50";

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
      {page > 1 ? (
        <Link href={link(page - 1)} aria-label="Previous page" className={`${buttonClass} ${linkClass}`}>
          <Icon name="chevron-left" size={16} />
        </Link>
      ) : (
        <span className={`${buttonClass} border-white/[45] text-ink-400`} aria-hidden="true">
          <Icon name="chevron-left" size={16} />
        </span>
      )}

      {pageNumbers(page, totalPages).map((entry, index) =>
        entry === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-ink-500" aria-hidden="true">
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={link(entry)}
            aria-current={entry === page ? "page" : undefined}
            className={`${buttonClass} ${
              entry === page
                ? "border-accent-400/50 bg-accent-500/25 text-accent-200 shadow-glow"
                : "border-white/[55] bg-white/[45] text-ink-100 hover:border-white/80 hover:text-ink-50"
            }`}
          >
            {entry}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link href={link(page + 1)} aria-label="Next page" className={`${buttonClass} ${linkClass}`}>
          <Icon name="chevron-right" size={16} />
        </Link>
      ) : (
        <span className={`${buttonClass} border-white/[45] text-ink-400`} aria-hidden="true">
          <Icon name="chevron-right" size={16} />
        </span>
      )}
    </nav>
  );
}
