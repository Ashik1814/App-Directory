import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DownloadLinkButton } from "@/components/DownloadLinkButton";
import { Icon } from "@/components/Icons";
import { ModBadge } from "@/components/AppCard";
import { getAppBySlug, getAppVersions, getStaticAppParams } from "@/lib/queries";
import { pageMetadata } from "@/lib/metadata";
import { formatDate, hostOf } from "@/lib/utils";
import type { PageParams } from "@/lib/types";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return getStaticAppParams();
}

async function loadDownloadPage(slug: string) {
  const app = await getAppBySlug(slug);
  if (!app) return null;
  const versions = await getAppVersions(app.id);
  return { app, versions };
}

export async function generateMetadata({ params }: { params: PageParams<"slug"> }): Promise<Metadata> {
  const { slug } = await params;
  const app = await getAppBySlug(slug);
  if (!app) return { title: "App not found", robots: { index: false } };
  return pageMetadata({
    title: `Download ${app.name} APK ${app.version} (${app.modLabel}) - All Versions`,
    description: `Download ${app.name} ${app.version} APK for Android (${app.fileSize}, ${app.androidRequirement}) with the latest build, older versions and mirror links.`,
    path: `/apps/${app.slug}/download`,
    absolute: true,
  });
}

export default async function DownloadPage({ params }: { params: PageParams<"slug"> }) {
  const { slug } = await params;
  const data = await loadDownloadPage(slug);
  if (!data) notFound();
  const { app, versions } = data;
  const appPath = `/apps/${app.slug}`;
  const latest = versions.find((version) => version.isLatest) ?? versions[0];
  const older = versions.filter((version) => version.id !== latest?.id);

  return (
    <div className="container-page space-y-6 py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Apps", path: "/apps" },
          { name: app.category.name, path: `/category/${app.category.slug}` },
          { name: app.name, path: appPath },
          { name: "Download" },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-ink-50 sm:text-2xl">Download {app.name} APK</h1>
            <p className="mt-2 text-sm text-ink-300">
              {app.seoTitle}. Pick a version below; every button opens the external hosting service in a new tab.
            </p>
          </div>

          {latest ? (
            <section aria-labelledby="latest-title" className="card border-accent-400/40 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-accent-400/40 bg-accent-500/20 px-2 py-0.5 text-xs font-bold text-accent-200">Latest version</span>
                <ModBadge label={app.modLabel} />
              </div>
              <h2 id="latest-title" className="mt-3 text-xl font-bold text-ink-50">
                {latest.versionLabel}
              </h2>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-ink-400 sm:grid-cols-4">
                <div>
                  <dt className="text-ink-500">File size</dt>
                  <dd className="font-medium text-ink-50">{latest.fileSize}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Architecture</dt>
                  <dd className="font-medium text-ink-50">{latest.architecture || "Universal"}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Mod info</dt>
                  <dd className="font-medium text-ink-50">{latest.modInfo}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Released</dt>
                  <dd className="font-medium text-ink-50">{formatDate(latest.releasedAt)}</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <DownloadLinkButton
                  appId={app.id}
                  versionId={latest.id}
                  href={latest.externalDownloadUrl}
                  label="Download APK"
                  hint={hostOf(latest.externalDownloadUrl)}
                  className="sm:flex-1"
                />
                {latest.mirrorDownloadUrl && (
                  <DownloadLinkButton
                    appId={app.id}
                    versionId={latest.id}
                    href={latest.mirrorDownloadUrl}
                    label="Mirror link"
                    hint={hostOf(latest.mirrorDownloadUrl)}
                    secondary
                    className="sm:flex-1"
                  />
                )}
              </div>
            </section>
          ) : (
            <div className="alert alert-info">No download links are available right now. Please check back later.</div>
          )}

          <section id="older-versions" aria-labelledby="older-title">
            <h2 id="older-title" className="text-xl font-bold text-ink-50">
              Older versions
            </h2>
            {older.length === 0 ? (
              <p className="mt-2 text-sm text-ink-400">This app has no earlier builds in the archive yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {older.map((version) => (
                  <li key={version.id} className="card p-4">
                    <h3 className="text-base font-semibold text-ink-50">{version.versionLabel}</h3>
                    <p className="mt-1 text-xs text-ink-400">
                      {version.fileSize} · {version.architecture || "Universal"} · {version.modInfo} · Released {formatDate(version.releasedAt)}
                    </p>
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <DownloadLinkButton
                        appId={app.id}
                        versionId={version.id}
                        href={version.externalDownloadUrl}
                        label="Download"
                        hint={hostOf(version.externalDownloadUrl)}
                        className="py-2 text-sm sm:flex-1"
                      />
                      {version.mirrorDownloadUrl && (
                        <DownloadLinkButton
                          appId={app.id}
                          versionId={version.id}
                          href={version.mirrorDownloadUrl}
                          label="Mirror"
                          hint={hostOf(version.mirrorDownloadUrl)}
                          secondary
                          className="py-2 text-sm sm:flex-1"
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <img src={app.iconUrl} alt={`${app.name} icon`} width={48} height={48} className="h-12 w-12 rounded-xl shadow-icon" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink-50">{app.name}</p>
                <p className="truncate text-xs text-ink-400">
                  {app.version} · {app.fileSize}
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-400">Requires</dt>
                <dd className="text-ink-100">{app.androidRequirement}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-400">Developer</dt>
                <dd className="truncate text-ink-100">{app.developer}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-400">Versions</dt>
                <dd className="text-ink-100">{versions.length}</dd>
              </div>
            </dl>
            <Link href={appPath} className="btn-secondary mt-4 w-full">
              <Icon name="arrow-left" size={16} />
              Back to app page
            </Link>
          </div>

          <div className="alert alert-info">
            <p className="flex gap-2 font-semibold text-sky-700">
              <Icon name="info" size={16} className="mt-0.5 shrink-0" />
              About these links
            </p>
            <p className="mt-1">
              Files are hosted on third-party services (Google Drive, MediaFire, Mega, PixelDrain and similar). Links are
              marked <code className="rounded bg-sky-400/20 px-1">nofollow</code>, open in a new tab and are checked by the
              editorial team. Always scan downloaded files before installing.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
