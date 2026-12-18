import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, Panel, StatTile, StatusBadge } from "@/components/admin/ui";
import { Icon } from "@/components/Icons";
import { getAdminOverview } from "@/lib/queries";
import { formatCount, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const overview = await getAdminOverview();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dashboard"
        description="What is live, what is waiting, and what changed recently. Changes made on any admin screen refresh the public pages immediately."
        actions={
          <Link href="/admin/apps/new" className="btn-primary">
            <Icon name="plus" size={16} />
            Add app
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile label="Published apps" value={String(overview.published)} hint={`${overview.featured} featured on the home page`} />
        <StatTile label="Total downloads" value={formatCount(overview.totalDownloads)} hint="Clicks on download buttons" />
        <StatTile label="Drafts" value={String(overview.drafts)} hint="Invisible to visitors" />
        <StatTile label="Categories" value={String(overview.categoryCount)} hint="Used by the navigation and sitemap" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Recently updated apps" description="Latest edits first" className="lg:col-span-2">
          <ol className="divide-y divide-ink-800">
            {overview.recent.map((app) => (
              <li key={app.id} className="flex items-center gap-3 py-3">
                <img
                  src={app.iconUrl}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 shrink-0 rounded-lg border border-ink-700 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/apps/${app.id}/edit`} className="block truncate font-semibold text-ink-50 transition hover:text-accent-300">
                    {app.name}
                  </Link>
                  <p className="truncate text-xs text-ink-400">
                    {app.category.name} · {app.version} · updated {formatDate(app.updatedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {app.isTopFeatured && (
                    <span className="rounded-full bg-accent-500/15 px-2 py-0.5 text-xs font-semibold text-accent-300">Featured</span>
                  )}
                  <StatusBadge published={app.isPublished} />
                </div>
              </li>
            ))}
          </ol>
          <Link
            href="/admin/apps"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-300 transition hover:text-accent-200"
          >
            Open the Apps manager
            <Icon name="arrow-right" size={16} />
          </Link>
        </Panel>

        <div className="space-y-6">
          <Panel title="Drafts waiting" description="Unpublished listings">
            {overview.waiting.length === 0 ? (
              <p className="text-sm text-ink-400">No drafts. Every listing is published.</p>
            ) : (
              <ul className="space-y-3">
                {overview.waiting.map((app) => (
                  <li key={app.id} className="flex items-center gap-3">
                    <img src={app.iconUrl} alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-lg border border-ink-700" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/apps/${app.id}/edit`} className="block truncate text-sm font-semibold text-ink-50 hover:text-accent-300">
                        {app.name}
                      </Link>
                      <p className="truncate text-xs text-ink-500">
                        {app.category.name} · edited {formatDate(app.updatedAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Most downloaded" description="Published apps by download count">
            <ol className="space-y-2">
              {overview.topDownloads.map((app, index) => (
                <li key={app.id} className="flex items-center gap-3 text-sm">
                  <span className="w-5 text-xs font-bold tabular-nums text-ink-500">{index + 1}.</span>
                  <Link href={`/admin/apps/${app.id}/edit`} className="min-w-0 flex-1 truncate text-ink-100 hover:text-accent-300">
                    {app.name}
                  </Link>
                  <span className="tabular-nums text-ink-400">{formatCount(app.downloadCount)}</span>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel title="Quick actions">
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/admin/apps/new" className="flex items-center gap-2 text-ink-100 hover:text-accent-300">
                  <Icon name="plus" size={16} /> Add a new app
                </Link>
              </li>
              <li>
                <Link href="/admin/apps" className="flex items-center gap-2 text-ink-100 hover:text-accent-300">
                  <Icon name="layers" size={16} /> Search, publish or delete apps
                </Link>
              </li>
              <li>
                <Link href="/admin/categories" className="flex items-center gap-2 text-ink-100 hover:text-accent-300">
                  <Icon name="tag" size={16} /> Manage categories
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="flex items-center gap-2 text-ink-100 hover:text-accent-300">
                  <Icon name="external" size={16} /> Check the public sitemap
                </Link>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
