import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CategoryIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, breadcrumbJsonLd } from "@/lib/seo";
import { getCategoriesWithSampleApps, getPublicCategoriesWithCounts } from "@/lib/queries";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "All Categories - Browse Android Apps by Category",
  description:
    "Every category of the Android app directory: video editors, games, tools, music, social and productivity apps with exact versions and free external download links.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const [categories, samples] = await Promise.all([getPublicCategoriesWithCounts(), getCategoriesWithSampleApps(4)]);
  const totalApps = categories.reduce((sum, category) => sum + category._count.apps, 0);

  return (
    <div className="container-page space-y-6 py-6 sm:py-8">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Categories" }]} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Categories" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "All categories",
          description: "Every category of the Android app directory.",
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: categories.length,
            itemListElement: categories.map((category, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: category.name,
              url: absoluteUrl(`/category/${category.slug}`),
            })),
          },
        }}
      />

      <section>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-50 sm:text-3xl">All categories</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-300">
          {categories.length} categor{categories.length === 1 ? "y" : "ies"} listing {totalApps} published app{totalApps === 1 ? "" : "s"}. Open a
          category to sort its apps by newest, most downloaded or highest rated.
        </p>
      </section>

      {categories.length === 0 ? (
        <p className="text-sm text-ink-400">No categories have been created yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const sample = samples.get(category.slug) ?? [];
            return (
              <li key={category.id}>
                <Link href={`/category/${category.slug}`} className="card flex h-full flex-col p-4 transition hover:border-white/75 sm:p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[55] bg-white/[45] text-accent-300 backdrop-blur-lg">
                      <CategoryIcon name={category.iconName} size={22} />
                    </span>
                    <span>
                      <span className="block text-base font-bold text-ink-50">{category.name}</span>
                      <span className="block text-xs text-ink-400">
                        {category._count.apps} app{category._count.apps === 1 ? "" : "s"}
                      </span>
                    </span>
                  </div>
                  {sample.length > 0 && (
                    <span className="mt-3 block text-xs leading-relaxed text-ink-400">
                      Popular:{" "}
                      {sample.map((app, index) => (
                        <span key={app.slug}>
                          {index > 0 && ", "}
                          <span className="text-ink-200">{app.name}</span>
                        </span>
                      ))}
                    </span>
                  )}
                  <span className="mt-auto pt-3 text-sm font-medium text-accent-400">Browse {category.name} →</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
