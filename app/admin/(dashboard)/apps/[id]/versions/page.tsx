import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddVersionForm } from "@/components/admin/AddVersionForm";
import { ConfirmActionButton } from "@/components/admin/ConfirmActionButton";
import { AdminPageHeader, FlashBanner, Panel } from "@/components/admin/ui";
import { Icon } from "@/components/Icons";
import { deleteVersionAction, setLatestVersionAction } from "@/lib/actions/app-actions";
import { getAdminApp } from "@/lib/queries";
import { paramString } from "@/lib/catalog";
import { formatDate, hostOf } from "@/lib/utils";
import type { PageParams, PageSearchParams } from "@/lib/types";

export const metadata: Metadata = { title: "Download links" };

function hostLink(url: string, label: string, title: string) {
  return (
    <a
      href={url}
      target="_blank"
      rel="nofollow noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs text-accent-300 hover:text-accent-200"
      title={title}
    >
      <Icon name="external" size={14} />
      {label}
    </a>
  );
}

export default async function VersionsPage({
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
  const latest = app.versions.find((version) => version.isLatest) ?? null;

  return (
    <div className="space-y-6">
      <FlashBanner saved={paramString(query.saved)} error={paramString(query.error)} />
      <AdminPageHeader
        title={`Download links: ${app.name}`}
        description="Each row is one APK file on an external host, listed from the latest to the oldest. The latest row is the primary download button and the version shown on the app card."
        actions={
          <>
            <Link href={`/admin/apps/${app.id}/edit`} className="btn-secondary">
              <Icon name="edit" size={16} />
              Edit app
            </Link>
            <Link href={`/apps/${app.slug}/download`} className="btn-secondary" target="_blank" rel="noopener">
              <Icon name="external" size={16} />
              Download page
            </Link>
            <Link href="/admin/apps" className="btn-secondary">
              <Icon name="arrow-left" size={16} />
              Back to apps
            </Link>
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Panel title="Existing links" description={`${app.versions.length} ${app.versions.length === 1 ? "link" : "links"} stored`} className="lg:col-span-2">
          <ul className="space-y-3">
            {app.versions.map((version, index) => {
              const isLatest = version.id === latest?.id;
              return (
                <li key={version.id} className="rounded-xl border border-ink-800 bg-ink-950/60 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-ink-50">{version.versionLabel || "Untitled version"}</h2>
                    <span
                      className={
                        isLatest
                          ? "rounded-full bg-accent-500/15 px-2 py-0.5 text-xs font-semibold text-accent-300"
                          : "rounded-full bg-ink-800 px-2 py-0.5 text-xs font-semibold text-ink-300"
                      }
                    >
                      {isLatest ? "Latest" : `Older #${index + 1}`}
                    </span>
                  </div>

                  <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm text-ink-300 sm:grid-cols-2">
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-ink-500">File size:</dt>
                      <dd>{version.fileSize}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-ink-500">Architecture:</dt>
                      <dd>{version.architecture || "Any"}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-ink-500">Mod info:</dt>
                      <dd>{version.modInfo}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="shrink-0 text-ink-500">Released:</dt>
                      <dd>{formatDate(version.releasedAt)}</dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex flex-wrap gap-4">
                    {hostLink(version.externalDownloadUrl, `Primary: ${hostOf(version.externalDownloadUrl)}`, version.externalDownloadUrl)}
                    {version.mirrorDownloadUrl &&
                      hostLink(version.mirrorDownloadUrl, `Mirror: ${hostOf(version.mirrorDownloadUrl)}`, version.mirrorDownloadUrl)}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <ConfirmActionButton
                      action={setLatestVersionAction.bind(null, app.id, version.id)}
                      label="Set as latest"
                      pendingLabel="…"
                      disabled={isLatest}
                      title={isLatest ? "This is already the latest link" : "Make this the primary download and the version on the app card"}
                      icon="check"
                      className="btn-secondary px-2.5 py-1.5 text-xs"
                    />
                    <ConfirmActionButton
                      action={deleteVersionAction.bind(null, app.id, version.id)}
                      label="Remove"
                      confirm={`Remove the link for ${version.versionLabel}? Visitors can no longer download this file from the site.`}
                      pendingLabel="…"
                      disabled={app.versions.length <= 1}
                      title={app.versions.length <= 1 ? "Keep at least one download link" : "Remove this link"}
                      icon="trash"
                      className="btn-danger px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <AddVersionForm key={`${app.id}:${app.updatedAt.toISOString()}`} appId={app.id} />
      </div>
    </div>
  );
}
