import type { Metadata } from "next";
import Link from "next/link";
import { AppCard } from "@/components/AppCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmptyState } from "@/components/EmptyState";
import { SearchBox } from "@/components/SearchBox";
import { getSafeCategories, searchApps } from "@/lib/queries";
import { pageMetadata } from "@/lib/metadata";
import { paramString } from "@/lib/catalog";
import type { PageSearchParams } from "@/lib/types";

const MAX_QUERY_LENGTH = 100;
const SEARCH_LIMIT = 48;

function cleanQuery(value: unknown): string {
  return (paramString(value) ?? "").slice(0, MAX_QUERY_LENGTH);
}

export async function generateMetadata({ searchParams }: { searchParams: PageSearchParams }): Promise<Metadata> {
  const query = cleanQuery((await searchParams).q);
  return pageMetadata({
    title: query ? `Search results for "${query}"` : "Search apps",
    description: query
      ? `Android apps and games matching "${query}" with versions, file sizes and free external download links.`
      : "Search the Android app directory by app name, developer, package name or mod label.",
    path: "/search",
    index: false,
  });
}

export default async function SearchPage({ searchParams }: { searchParams: PageSearchParams }) {
  const query = cleanQuery((await searchParams).q);
  const [categories, results] = await Promise.all([
    getSafeCategories(),
    query ? searchApps(query, SEARCH_LIMIT) : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <section className="border-b border-white/[45]">
        <div className="container-page space-y-4 py-6 sm:py-8">
          <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Search" }]} />
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-50 sm:text-3xl">Search apps</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-300">
            Matches app names, SEO titles, developers, package names and mod labels. Press Enter to run the search.
          </p>
          <div className="max-w-2xl">
            <SearchBox initialQuery={query} />
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[55] bg-white/[45] px-3 py-1.5 text-xs font-medium text-ink-200 backdrop-blur-lg transition hover:border-white/80 hover:text-ink-50 sm:text-sm"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page">
        {!query ? (
          <EmptyState
            icon="search"
            title="Type an app name to start"
            text="Search by app name, developer, package name or mod label. Results show the version, file size and rating at a glance."
          />
        ) : results.length === 0 ? (
          <EmptyState
            icon="search"
            title={`No results for "${query}"`}
            text="Check the spelling, try a shorter word, or browse the catalog by category."
            action={{ href: "/apps", label: "Browse all apps" }}
          />
        ) : (
          <section aria-labelledby="results-title">
            <h2 id="results-title" className="text-lg font-bold text-ink-50">
              {results.length}
              {results.length === SEARCH_LIMIT ? "+" : ""} result{results.length === 1 ? "" : "s"} for &ldquo;{query}&rdquo;
            </h2>
            <div className="mt-4 grid gap-3">
              {results.map((app) => (
                <AppCard key={app.id} app={app} layout="list" />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
