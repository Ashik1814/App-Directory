import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogSection } from "@/components/CatalogSection";
import { getCategories, getApps, getCategoryBySlug, getFeaturedApps } from "@/lib/queries";
import { parsePage, parseSort, parseView, paramString } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import type { PageSearchParams } from "@/lib/types";

export const metadata: Metadata = pageMetadata({
  title: "All Apps - Newest, Most Downloaded & Highest Rated",
  description:
    "The complete catalog of Android apps, games and tools with versions, file sizes and free external download links. Sort by newest, most downloaded or highest rated.",
  path: "/apps",
});

export default async function AppsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const params = await searchParams;
  const sort = parseSort(params.sort);
  const page = parsePage(params.page);
  const view = parseView(params.view);
  const categorySlug = paramString(params.category);

  const [categories, featured, activeCategory, result] = await Promise.all([
    getCategories(),
    getFeaturedApps(6),
    categorySlug ? getCategoryBySlug(categorySlug) : Promise.resolve(null),
    getApps({ sort, page, category: categorySlug }),
  ]);

  if (categorySlug && !activeCategory) notFound();

  return (
    <>
      <div className="border-b border-white/[45]">
        <div className="container-page py-6 sm:py-8">
          <h1 className="text-xl font-bold tracking-tight text-ink-50 sm:text-2xl">All apps</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-200">
            {result.total} published app{result.total === 1 ? "" : "s"}
            {activeCategory ? ` in ${activeCategory.name}` : " across every category"}. Use the pills to filter by
            category, the menu to sort, and the toggle for list view.
          </p>
        </div>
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
        basePath="/apps"
        heading={activeCategory ? `${activeCategory.name} apps` : "Browse the catalog"}
        featured={categorySlug ? undefined : featured}
        featuredTitle="Top featured apps"
      />
    </>
  );
}
