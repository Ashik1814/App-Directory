import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogSection } from "@/components/CatalogSection";
import { CategoryIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { getApps, getCategories, getCategoryBySlug, getStaticCategoryParams } from "@/lib/queries";
import { parsePage, parseSort, parseView } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { categoryJsonLd } from "@/lib/seo";
import type { PageParams, PageSearchParams } from "@/lib/types";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return getStaticCategoryParams();
}

function categoryDescription(name: string, count: number) {
  return `${count} ${name} apps and games for Android with exact versions, file sizes, mod features, screenshots and free external download links. Sort by newest, most downloaded or highest rated.`;
}

export async function generateMetadata({ params }: { params: PageParams<"slug"> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category not found", robots: { index: false } };
  return pageMetadata({
    title: `${category.name} APKs for Android - Download ${category.name} Apps`,
    description: categoryDescription(category.name, category._count.apps),
    path: `/category/${category.slug}`,
  });
}

export default async function CategoryPage({ params, searchParams }: { params: PageParams<"slug">; searchParams: PageSearchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const sort = parseSort(query.sort);
  const page = parsePage(query.page);
  const view = parseView(query.view);

  const [category, categories, result] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
    getApps({ sort, page, category: slug }),
  ]);
  if (!category) notFound();

  const basePath = `/category/${category.slug}`;
  const otherCategories = categories.filter((item) => item.slug !== category.slug);
  const description = categoryDescription(category.name, result.total);

  return (
    <>
      <section className="border-b border-white/[45]">
        <div className="container-page space-y-4 py-6 sm:py-8">
          <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Categories", path: "/categories" }, { name: category.name }]} />
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/[55] bg-white/[45] text-accent-300 backdrop-blur-lg">
              <CategoryIcon name={category.iconName} size={28} />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink-50 sm:text-3xl">{category.name}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-300">{description}</p>
            </div>
          </div>
        </div>
      </section>

      <JsonLd
        data={categoryJsonLd({
          categoryName: category.name,
          slug: category.slug,
          description,
          appSlugs: result.apps.map((app) => app.slug),
        })}
      />

      <CatalogSection
        categories={categories}
        apps={result.apps}
        total={result.total}
        totalPages={result.totalPages}
        sort={sort}
        view={view}
        category={category.name}
        categorySlug={category.slug}
        page={page}
        basePath={basePath}
        categoryMode="path"
        heading={`${category.name} apps`}
      />

      {otherCategories.length > 0 && (
        <section className="container-page pb-6" aria-labelledby="other-categories-title">
          <h2 id="other-categories-title" className="text-base font-bold text-ink-50">
            Browse other categories
          </h2>
          <ul className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {otherCategories.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/category/${item.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[55] bg-white/[45] px-3 py-1.5 text-xs font-medium text-ink-200 backdrop-blur-lg transition hover:border-white/80 hover:text-ink-50 sm:text-sm"
                >
                  <CategoryIcon name={item.iconName} size={14} />
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
