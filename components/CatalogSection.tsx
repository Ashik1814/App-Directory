import { AppCard } from "./AppCard";
import { CatalogControls } from "./CatalogControls";
import { EmptyState } from "./EmptyState";
import { FeaturedStrip } from "./FeaturedStrip";
import { Pagination } from "./Pagination";
import type { CategoryMode } from "./CatalogControls";
import type { AppCardData } from "@/lib/queries";
import type { CategoryOption, FeaturedApp, SortKey, ViewMode } from "@/lib/types";

type CatalogSectionProps = {
  categories: CategoryOption[];
  apps: AppCardData[];
  total: number;
  totalPages: number;
  sort: SortKey;
  view: ViewMode;
  category: string | null;
  categorySlug: string | null;
  page: number;
  basePath: string;
  categoryMode?: CategoryMode;
  heading: string;
  featured?: FeaturedApp[];
  featuredTitle?: string;
};

export function CatalogSection({
  categories,
  apps,
  total,
  totalPages,
  sort,
  view,
  category,
  categorySlug,
  page,
  basePath,
  categoryMode = "query",
  heading,
  featured,
  featuredTitle = "Top apps",
}: CatalogSectionProps) {
  const empty =
    apps.length === 0 ? (
      <EmptyState
        title={category ? `No apps in ${category} yet` : "No apps published yet"}
        text={
          category
            ? "Try another category or check back soon - new listings are added regularly."
            : "Publish apps from the admin panel and they appear here instantly."
        }
        action={category ? { href: "/apps", label: "Browse all apps" } : undefined}
      />
    ) : null;

  return (
    <div className="container-page space-y-5 py-6 sm:py-8">
      {featured && featured.length > 0 && <FeaturedStrip apps={featured} title={featuredTitle} />}

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="heading-lg">{heading}</h2>
          <p className="mt-0.5 text-sm text-ink-200">
            {total} app{total === 1 ? "" : "s"}
            {category ? ` in ${category}` : ""}
            {totalPages > 1 ? ` · page ${page} of ${totalPages}` : ""}
          </p>
        </div>
      </div>

      <CatalogControls categories={categories} sort={sort} view={view} category={categorySlug} basePath={basePath} categoryMode={categoryMode} />

      {empty ?? (
        <div
          className={
            view === "grid"
              ? "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
              : "grid gap-3"
          }
        >
          {apps.map((app) => (
            <AppCard key={app.id} app={app} layout={view} />
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} basePath={basePath} sort={sort} view={view} category={categoryMode === "query" ? categorySlug : null} />
    </div>
  );
}
