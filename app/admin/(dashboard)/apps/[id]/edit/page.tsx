import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppForm } from "@/components/admin/AppForm";
import { AdminPageHeader, FlashBanner } from "@/components/admin/ui";
import { Icon } from "@/components/Icons";
import { getAdminApp, getAdminCategories, toAppFormInitial } from "@/lib/queries";
import { paramString } from "@/lib/catalog";
import type { PageParams, PageSearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Edit app" };

export default async function EditAppPage({
  params,
  searchParams,
}: {
  params: PageParams<"id">;
  searchParams: PageSearchParams;
}) {
  const { id } = await params;
  const query = await searchParams;

  const app = await getAdminApp(id);
  if (!app) notFound();
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <FlashBanner saved={paramString(query.saved)} error={paramString(query.error)} />
      <AdminPageHeader
        title={`Edit ${app.name}`}
        description={`The public page is /apps/${app.slug}. Changing the slug moves the page to a new address, so keep it unless the name really changes.`}
        actions={
          <>
            <Link href={`/apps/${app.slug}`} className="btn-secondary" target="_blank" rel="noopener">
              <Icon name="external" size={16} />
              View page
            </Link>
            <Link href={`/admin/apps/${app.id}/versions`} className="btn-secondary">
              <Icon name="link" size={16} />
              Download links
            </Link>
            <Link href="/admin/apps" className="btn-secondary">
              <Icon name="arrow-left" size={16} />
              Back to apps
            </Link>
          </>
        }
      />
      <AppForm
        key={`${app.id}:${app.updatedAt.toISOString()}:${app.versions.length}`}
        categories={categories}
        initial={toAppFormInitial(app)}
      />
    </div>
  );
}
