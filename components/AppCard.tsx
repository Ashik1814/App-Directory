import Link from "next/link";
import type { AppCardData } from "@/lib/queries";
import { Icon } from "./Icons";
import { Rating } from "./Rating";
import { formatCount } from "@/lib/utils";

type AppCardProps = {
  app: AppCardData;
  layout?: "grid" | "list";
};

export function ModBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={`inline-flex max-w-full items-center truncate rounded-full border border-amber-500/40 bg-amber-100/70 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ${className ?? ""}`}
    >
      {label}
    </span>
  );
}

export function AppCard({ app, layout = "grid" }: AppCardProps) {
  const href = `/apps/${app.slug}`;

  if (layout === "list") {
    return (
      <Link
        href={href}
        className="card group flex items-center gap-3.5 p-3 transition hover:border-white/80 hover:shadow-card-hover sm:p-4 sm:gap-4"
      >
        <span className="relative shrink-0">
          <img
            src={app.iconUrl}
            alt={`${app.name} icon`}
            width={56}
            height={56}
            loading="lazy"
            className="h-12 w-12 rounded-[26%] shadow-icon sm:h-14 sm:w-14"
          />
          {app.isTopFeatured && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-ink-950 bg-accent-500" aria-label="Featured">
              <Icon name="star" size={9} filled className="text-white" />
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-semibold text-ink-50 transition group-hover:text-accent-300 sm:text-base">{app.name}</span>
            <ModBadge label={app.modLabel} />
          </span>
          <span className="mt-0.5 line-clamp-1 block text-xs text-ink-200 sm:text-sm">
            {app.category.name} · {app.developer}
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-200">
            <Rating rating={app.rating} count={app.ratingCount} />
            <span className="tabular-nums">{formatCount(app.downloadCount)} downloads</span>
          </span>
        </span>
        <span className="hidden shrink-0 flex-col items-end justify-center gap-1 text-right sm:flex">
          <span className="text-sm font-medium text-ink-100">{app.version}</span>
          <span className="text-xs text-ink-200">{app.fileSize}</span>
        </span>
        <Icon name="chevron-right" size={18} className="hidden shrink-0 self-center text-ink-400 transition group-hover:text-accent-400 sm:block" />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="card group flex h-full flex-col p-3 transition hover:-translate-y-0.5 hover:border-white/80 hover:shadow-card-hover"
    >
      <span className="flex items-start gap-3">
        <img
          src={app.iconUrl}
          alt={`${app.name} icon`}
          width={56}
          height={56}
          loading="lazy"
          className="h-12 w-12 shrink-0 rounded-[26%] shadow-icon sm:h-14 sm:w-14"
        />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-1.5">
            {app.isTopFeatured && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-400" aria-label="Featured" />}
            {app.isEditorsChoice && !app.isTopFeatured && (
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" aria-label="Editor's pick" />
            )}
            <span className="truncate text-sm font-semibold text-ink-50 transition group-hover:text-accent-300 sm:text-base">
              {app.name}
            </span>
          </span>
          <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-200">
            <span className="truncate">{app.category.name}</span>
          </span>
          <span className="mt-1 block truncate text-xs tabular-nums text-ink-200">
            {app.version} · {app.fileSize}
          </span>
        </span>
      </span>

      <span className="mt-3 flex min-w-0 items-center justify-between gap-2 border-t border-white/[50] pt-2.5">
        <Rating rating={app.rating} count={app.ratingCount} className="min-w-0" />
        <span className="inline-flex shrink-0 items-center gap-1 truncate text-xs font-medium text-ink-200 transition group-hover:text-accent-300">
          <Icon name="download" size={12} />
          {formatCount(app.downloadCount)}
        </span>
      </span>
    </Link>
  );
}
