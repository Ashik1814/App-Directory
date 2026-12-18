import type { Metadata } from "next";
import Link from "next/link";
import { CatalogSection } from "@/components/CatalogSection";
import { CategoryIcon } from "@/components/Icons";
import { getApps, getCategories } from "@/lib/queries";
import { parsePage, parseSort, parseView } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import type { PageSearchParams } from "@/lib/types";

export const metadata: Metadata = pageMetadata({
  title: "Android Games - Download Game APKs for Android",
  description:
    "Android games across arcade, puzzle, racing and strategy genres with exact versions, file sizes, mod features and free external download links. Sorted by newest, most downloaded and highest rated.",
  path: "/games",
});

const isGameCategory = (slug: string, name: string) => /game/i.test(slug) || /game/i.test(name);

export default async function GamesPage({ searchParams }: { searchParams: PageSearchParams }) {
  const params = await searchParams;
  const sort = parseSort(params.sort);
  const page = parsePage(params.page);
  const view = parseView(params.view);

  const [categories, result] = await Promise.all([getCategories(), getApps({ sort, page, games: true })]);
  const gameCategories = categories.filter((category) => isGameCategory(category.slug, category.name));

  return (
    <>
      <section className="border-b border-white/[45]">
        <div className="container-page space-y-4 py-6 sm:py-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-50 sm:text-3xl">Android games</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-300">
            {result.total} game{result.total === 1 ? "" : "s"} with exact versions, file sizes, mod features and free external download
            links. Sort the list or jump straight to a genre.
          </p>
          {gameCategories.length > 0 && (
            <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {gameCategories.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[55] bg-white/[45] px-3 py-1.5 text-xs font-medium text-ink-200 backdrop-blur-lg transition hover:border-white/80 hover:text-ink-50 sm:text-sm"
                  >
                    <CategoryIcon name={category.iconName} size={14} />
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <CatalogSection
        categories={categories}
        apps={result.apps}
        total={result.total}
        totalPages={result.totalPages}
        sort={sort}
        view={view}
        category={null}
        categorySlug={null}
        page={page}
        basePath="/games"
        categoryMode="none"
        heading="All games"
      />
    </>
  );
}
