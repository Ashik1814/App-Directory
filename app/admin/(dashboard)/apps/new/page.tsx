import type { Metadata } from "next";
import Link from "next/link";
import { AppForm } from "@/components/admin/AppForm";
import { AdminPageHeader, FlashBanner } from "@/components/admin/ui";
import { Icon } from "@/components/Icons";
import { getAdminCategories } from "@/lib/queries";
import { paramString } from "@/lib/catalog";
import type { PageSearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Add app" };

export default async function NewAppPage({ searchParams }: { searchParams: PageSearchParams }) {
  const params = await searchParams;
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <FlashBanner error={paramString(params.error)} />
      <AdminPageHeader
        title="Add app"
        description="Create a listing with its first download link. It goes live as soon as you save it as published."
        actions={
          <Link href="/admin/apps" className="btn-secondary">
            <Icon name="arrow-left" size={16} />
            Back to apps
          </Link>
        }
      />
      <AppForm categories={categories} initial={null} />
    </div>
  );
}
