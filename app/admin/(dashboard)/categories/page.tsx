import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CategoryCreateForm } from "@/components/admin/CategoryCreateForm";
import { CategoryRow } from "@/components/admin/CategoryRow";
import { AdminPageHeader, FlashBanner, Panel } from "@/components/admin/ui";
import { Icon } from "@/components/Icons";
import { getSession, hasPermission } from "@/lib/auth";
import { getAdminCategories } from "@/lib/queries";
import { paramString } from "@/lib/catalog";
import type { PageSearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage({ searchParams }: { searchParams: PageSearchParams }) {
  const session = await getSession();
  if (!hasPermission(session?.role, "categories:manage")) redirect("/admin");

  const query = await searchParams;
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <FlashBanner saved={paramString(query.saved)} deleted={paramString(query.deleted)} error={paramString(query.error)} />

      <AdminPageHeader
        title="Categories"
        description="Categories drive the navigation, the category landing pages, the catalog filter and the sitemap. Renaming a category keeps its page address as long as the slug stays the same."
        actions={
          <Link href="/admin/apps" className="btn-secondary">
            <Icon name="arrow-left" size={16} />
            Back to apps
          </Link>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Panel title="Existing categories" description={`${categories.length} ${categories.length === 1 ? "category" : "categories"}`} className="lg:col-span-2">
          <ul className="divide-y divide-ink-800">
            {categories.map((category) => (
              <CategoryRow key={`${category.id}:${category.updatedAt}`} category={category} />
            ))}
          </ul>
        </Panel>

        <CategoryCreateForm />
      </div>
    </div>
  );
}
