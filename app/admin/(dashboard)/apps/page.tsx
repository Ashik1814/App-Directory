import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, FlashBanner, StatusBadge } from "@/components/admin/ui";
import { ConfirmActionButton } from "@/components/admin/ConfirmActionButton";
import { Icon } from "@/components/Icons";
import { deleteAppAction, toggleFeaturedAction, togglePublishAction } from "@/lib/actions/app-actions";
import { getSession, hasPermission } from "@/lib/auth";
import { ADMIN_PAGE_SIZE, getAdminApps, parseAdminQuery, paramString } from "@/lib/queries";
import { formatCount, formatDate } from "@/lib/utils";
import type { PageSearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Apps" };

function pageUrl(q: string, page: number): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/apps?${query}` : "/admin/apps";
}

type RowApp = {
  id: string;
  name: string;
  slug: string;
  iconUrl: string;
  version: string;
  fileSize: string;
  rating: number;
  ratingCount: number;
  downloadCount: number;
  isPublished: boolean;
  isTopFeatured: boolean;
  isEditorsChoice: boolean;
  updatedAt: Date;
  category: { name: string; slug: string };
  _count: { versions: number };
};

function RowActions({ app, canDelete }: { app: Pick<RowApp, "id" | "name" | "isPublished" | "isTopFeatured">; canDelete: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Link href={`/admin/apps/${app.id}/edit`} className="btn-secondary px-2.5 py-1.5 text-xs" title="Edit the listing">
        <Icon name="edit" size={14} />
        Edit
      </Link>
      <Link
        href={`/admin/apps/${app.id}/versions`}
        className="btn-secondary px-2.5 py-1.5 text-xs"
        title="Add a new version or manage the external download links"
      >
        <Icon name="link" size={14} />
        Add version
      </Link>
      <ConfirmActionButton
        action={togglePublishAction.bind(null, app.id)}
        label={app.isPublished ? "Unpublish" : "Publish"}
        pendingLabel="…"
        title={app.isPublished ? "Turn this listing into a draft" : "Publish this listing on the site"}
        className="btn-secondary px-2.5 py-1.5 text-xs"
      />
      <ConfirmActionButton
        action={toggleFeaturedAction.bind(null, app.id)}
        label={app.isTopFeatured ? "Unfeature" : "Feature"}
        pendingLabel="…"
        title={app.isTopFeatured ? "Remove from the featured strip" : "Show in the featured strip on the home page"}
        className="btn-secondary px-2.5 py-1.5 text-xs"
      />
      {canDelete && (
        <ConfirmActionButton
          action={deleteAppAction.bind(null, app.id)}
          label="Delete"
          confirm={`Delete "${app.name}" together with all of its download links? This cannot be undone.`}
          pendingLabel="…"
          title="Delete this app"
          icon="trash"
          className="btn-danger px-2.5 py-1.5 text-xs"
        />
      )}
    </div>
  );
}

function StatusBadges({ app }: { app: Pick<RowApp, "isPublished" | "isTopFeatured" | "isEditorsChoice"> }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <StatusBadge published={app.isPublished} />
      {app.isTopFeatured && (
        <span className="rounded-full bg-accent-500/15 px-2 py-0.5 text-xs font-semibold text-accent-300">Featured</span>
      )}
      {app.isEditorsChoice && (
        <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-xs font-semibold text-violet-700">Editor&rsquo;s pick</span>
      )}
    </div>
  );
}

export default async function AdminAppsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const params = await searchParams;
  const session = await getSession();
  const canDelete = hasPermission(session?.role, "apps:delete");
  const { q, page } = parseAdminQuery(params);
  const { apps, total, totalPages, page: currentPage } = await getAdminApps({ q, page });
  const first = total === 0 ? 0 : (currentPage - 1) * ADMIN_PAGE_SIZE + 1;
  const last = Math.min(currentPage * ADMIN_PAGE_SIZE, total);

  return (
    <div className="space-y-6">
      <FlashBanner saved={paramString(params.saved)} deleted={paramString(params.deleted)} error={paramString(params.error)} />

      <AdminPageHeader
        title="Apps"
        description="Every listing in the catalog, newest edits first. Search by name, slug, developer or package name."
        actions={
          <Link href="/admin/apps/new" className="btn-primary">
            <Icon name="plus" size={16} />
            Add app
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form method="get" action="/admin/apps" role="search" className="flex w-full max-w-xl flex-wrap items-center gap-2 sm:flex-nowrap">
          <label htmlFor="admin-apps-q" className="sr-only">
            Search apps
          </label>
          <input
            id="admin-apps-q"
            name="q"
            defaultValue={q}
            placeholder="Search name, slug, developer or package"
            className="input min-w-0 flex-1"
          />
          <button type="submit" className="btn-secondary shrink-0 px-3 py-2">
            <Icon name="search" size={16} />
            Search
          </button>
          {q && (
            <Link href="/admin/apps" className="btn-secondary shrink-0 px-3 py-2 text-xs">
              Clear
            </Link>
          )}
        </form>
        <p className="text-xs text-ink-400">
          Showing {first}–{last} of {total} {total === 1 ? "app" : "apps"}
          {q ? ` for "${q}"` : ""}
        </p>
      </div>

      {apps.length === 0 ? (
        <div className="card p-10 text-center">
          <Icon name="layers" size={32} className="mx-auto text-ink-400" />
          <p className="mt-3 text-sm text-ink-300">
            {q ? `No apps match "${q}". Try a shorter search.` : "No apps yet. Create the first listing to publish it on the site."}
          </p>
          <Link href="/admin/apps/new" className="btn-primary mt-4">
            <Icon name="plus" size={16} />
            Add app
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {apps.map((app) => (
              <article key={app.id} className="card p-4">
                <div className="flex items-start gap-3">
                  <img src={app.iconUrl} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-lg border border-ink-700 object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/apps/${app.id}/edit`} className="block truncate font-semibold text-ink-50 hover:text-accent-300">
                      {app.name}
                    </Link>
                    <p className="truncate text-xs text-ink-400">
                      {app.category.name} · {app.version} · {app.fileSize}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusBadges app={app} />
                </div>
                <p className="mt-2 text-xs text-ink-400">
                  {app._count.versions} {app._count.versions === 1 ? "link" : "links"} · {formatCount(app.downloadCount)} downloads · ★{" "}
                  {app.rating.toFixed(1)} ({formatCount(app.ratingCount)}) · updated {formatDate(app.updatedAt)}
                </p>
                <div className="mt-3">
                  <RowActions app={app} canDelete={canDelete} />
                </div>
              </article>
            ))}
          </div>

          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="border-b border-ink-800 text-xs uppercase tracking-wider text-ink-400">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">App</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Version</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Downloads</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Rating</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Updated</th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800">
                {apps.map((app) => (
                  <tr key={app.id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={app.iconUrl}
                          alt=""
                          width={40}
                          height={40}
                          className="h-10 w-10 shrink-0 rounded-lg border border-ink-700 object-cover"
                        />
                        <div className="min-w-0">
                          <Link href={`/admin/apps/${app.id}/edit`} className="block max-w-[240px] truncate font-semibold text-ink-50 hover:text-accent-300">
                            {app.name}
                          </Link>
                          <p className="max-w-[240px] truncate text-xs text-ink-500">
                            /apps/{app.slug} · {app.category.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink-100">{app.version}</p>
                      <p className="text-xs text-ink-500">
                        {app.fileSize} · {app._count.versions} {app._count.versions === 1 ? "link" : "links"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadges app={app} />
                    </td>
                    <td className="px-4 py-3 tabular-nums text-ink-100">{formatCount(app.downloadCount)}</td>
                    <td className="px-4 py-3 tabular-nums text-ink-100">
                      ★ {app.rating.toFixed(1)}
                      <span className="text-xs text-ink-500"> ({formatCount(app.ratingCount)})</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-ink-300">{formatDate(app.updatedAt)}</td>
                    <td className="px-4 py-3">
                      <RowActions app={app} canDelete={canDelete} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {totalPages > 1 && (
        <nav aria-label="Apps pages" className="flex flex-col items-center gap-2 text-sm sm:flex-row sm:justify-between">
          <p className="text-ink-400">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            {currentPage > 1 ? (
              <Link href={pageUrl(q, currentPage - 1)} className="btn-secondary px-3 py-2" rel="prev">
                <Icon name="chevron-left" size={16} />
                Previous
              </Link>
            ) : (
              <span className="btn-secondary pointer-events-none px-3 py-2 opacity-50">
                <Icon name="chevron-left" size={16} />
                Previous
              </span>
            )}
            {currentPage < totalPages ? (
              <Link href={pageUrl(q, currentPage + 1)} className="btn-secondary px-3 py-2" rel="next">
                Next
                <Icon name="chevron-right" size={16} />
              </Link>
            ) : (
              <span className="btn-secondary pointer-events-none px-3 py-2 opacity-50">
                Next
                <Icon name="chevron-right" size={16} />
              </span>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
