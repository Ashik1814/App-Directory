import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdsterraBanner320x50 } from "@/components/ads/AdsterraBanner320x50";
import { AdsterraNativeBanner } from "@/components/ads/AdsterraNativeBanner";
import { CatalogSection } from "@/components/CatalogSection";
import { CategoryIcon, Icon } from "@/components/Icons";
import { getCategories, getApps, getCatalogStats, getCategoryBySlug, getFeaturedApps } from "@/lib/queries";
import { parsePage, parseSort, parseView, paramString } from "@/lib/catalog";
import { buildCatalogUrl, formatCount } from "@/lib/utils";
import { getSiteName } from "@/lib/seo";
import type { PageSearchParams } from "@/lib/types";

export function generateMetadata(): Metadata {
  const siteName = getSiteName();
  return {
    title: { absolute: `${siteName} - Android App & Utility Directory` },
    description:
      "Browse Android apps, games and tools with exact versions, file sizes, screenshots and free external download links, sorted by newest, most downloaded and highest rated.",
    alternates: { canonical: "/" },
    robots: { index: true, follow: true },
  };
}

export default async function HomePage({ searchParams }: { searchParams: PageSearchParams }) {
  const params = await searchParams;
  const sort = parseSort(params.sort);
  const page = parsePage(params.page);
  const view = parseView(params.view);
  const categorySlug = paramString(params.category);

  const [categories, featured, stats, activeCategory, result] = await Promise.all([
    getCategories(),
    getFeaturedApps(),
    getCatalogStats(),
    categorySlug ? getCategoryBySlug(categorySlug) : Promise.resolve(null),
    getApps({ sort, page, category: categorySlug }),
  ]);

  if (categorySlug && !activeCategory) notFound();

  const statsTiles = [
    { label: "Listings", value: String(stats.appCount) },
    { label: "Downloads", value: formatCount(stats.totalDownloads) },
    { label: "Categories", value: String(stats.categoryCount) },
  ];

  return (
    <>
      <section className="relative border-b border-white/[45]">
        <div className="container-page relative flex flex-col gap-8 py-8 sm:py-14 lg:flex-row lg:items-center lg:gap-12">
          <div className="min-w-0 max-w-2xl">
            <p className="eyebrow">Curated Android catalog</p>
            <h1 className="heading-xl mt-2 text-balance">
              Android apps, games &amp; tools,{" "}
              <span className="bg-gradient-to-r from-accent-300 via-accent-400 to-cyan-600 bg-clip-text text-transparent">
                listed honestly
              </span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-200 sm:text-base">
              Every listing shows the exact version, file size, Android requirement, what the mod unlocks, screenshots and
              free external download links - with older versions kept in the archive.
            </p>
            <dl className="mt-7 grid max-w-md grid-cols-3 gap-2 rounded-2xl border border-white/70 bg-white/10 p-2 shadow-card backdrop-blur-2xl sm:gap-3 sm:p-3">
              {statsTiles.map((tile) => (
                <div key={tile.label} className="rounded-xl border border-white/50 px-3 py-2.5 sm:px-4 sm:py-3">
                  <dt className="text-xs text-ink-200 sm:text-sm">{tile.label}</dt>
                  <dd className="mt-0.5 text-lg font-bold tabular-nums text-ink-50 sm:text-2xl">{tile.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {featured.slice(0, 4).length > 0 && (
            <div className="relative hidden shrink-0 lg:block" aria-label="Featured apps preview">
              <p className="eyebrow mb-3 text-center">Top apps right now</p>
              <div className="grid w-[22rem] grid-cols-2 gap-3 xl:w-[26rem]">
                {featured.slice(0, 4).map((app) => (
                  <Link
                    key={app.slug}
                    href={`/apps/${app.slug}`}
                    className="card group flex items-center gap-2.5 p-3 transition hover:border-white/80 hover:shadow-card-hover"
                  >
                    <img src={app.iconUrl} alt={`${app.name} icon`} width={36} height={36} className="h-9 w-9 shrink-0 rounded-[26%] shadow-icon" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink-50">{app.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-ink-200">{app.categoryName}</span>
                    </span>
                    <Icon name="arrow-right" size={14} className="shrink-0 text-ink-500 transition group-hover:text-accent-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="container-page relative -mt-1 pb-6">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/70 bg-white/20 px-3.5 py-2 text-xs font-medium text-ink-100 backdrop-blur-xl transition hover:border-white hover:bg-white/40 hover:text-ink-50 sm:text-sm"
              >
                <CategoryIcon name={category.iconName} size={14} />
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page">
        <AdsterraBanner320x50 />
        <AdsterraNativeBanner />
      </div>

      <CatalogSection
        categories={categories}
        apps={result.apps}
        total={result.total}
        totalPages={result.totalPages}
        sort={sort}
        view={view}
        category={activeCategory?.name ?? null}
        categorySlug={activeCategory?.slug ?? null}
        page={page}
        basePath="/"
        heading={activeCategory ? `${activeCategory.name} apps` : "All apps"}
        featured={categorySlug ? undefined : featured}
        featuredTitle="Top featured apps"
      />

      <div className="container-page pb-4 text-center text-xs text-ink-500">
        <Link href="/categories" className="hover:text-ink-300">
          Browse every category
        </Link>
        {" · "}
        <Link href={buildCatalogUrl("/apps", { sort, view, category: categorySlug, page })} className="hover:text-ink-300">
          Open the full catalog
        </Link>
      </div>
    </>
  );
}
