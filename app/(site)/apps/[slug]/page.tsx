import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AppCard, ModBadge } from "@/components/AppCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Icon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { Rating } from "@/components/Rating";
import { RichText } from "@/components/RichText";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import {
  getAppBySlug,
  getAppVersions,
  getRelatedApps,
  getStaticAppParams,
} from "@/lib/queries";
import { absoluteUrl, softwareApplicationJsonLd } from "@/lib/seo";
import { pageMetadata } from "@/lib/metadata";
import {
  extractVersionToken,
  formatDate,
  formatCount,
  hostOf,
  parseInstallGuide,
  parseJsonArray,
  splitDescription,
} from "@/lib/utils";
import type { PageParams } from "@/lib/types";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return getStaticAppParams();
}

async function loadAppPage(slug: string) {
  const app = await getAppBySlug(slug);
  if (!app) return null;
  const [versions, related] = await Promise.all([
    getAppVersions(app.id),
    getRelatedApps({ categoryId: app.categoryId, excludeId: app.id }),
  ]);
  return { app, versions, related: related.apps, relatedSameCategory: related.sameCategoryOnly };
}

export async function generateMetadata({ params }: { params: PageParams<"slug"> }): Promise<Metadata> {
  const { slug } = await params;
  const app = await getAppBySlug(slug);
  if (!app) return { title: "App not found", robots: { index: false } };
  return pageMetadata({
    title: app.seoTitle,
    description: app.metaDescription,
    path: `/apps/${app.slug}`,
    image: absoluteUrl(app.iconUrl),
    absolute: true,
  });
}

function SpecRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <tr className="align-top">
      <th scope="row" className="w-[42%] px-4 py-2.5 text-left font-medium text-ink-400">
        {label}
      </th>
      <td className="px-4 py-2.5 break-words text-ink-100">{children}</td>
    </tr>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[50] bg-white/[45] px-3 py-2 shadow-card backdrop-blur-lg">
      <dt className="text-xs text-ink-400">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold tabular-nums text-ink-50">{value}</dd>
    </div>
  );
}

export default async function AppPage({ params }: { params: PageParams<"slug"> }) {
  const { slug } = await params;
  const data = await loadAppPage(slug);
  if (!data) notFound();
  const { app, versions, related, relatedSameCategory } = data;

  const screenshots = parseJsonArray(app.screenshotsJson);
  const modFeatures = parseJsonArray(app.modFeaturesJson);
  const { about, install } = splitDescription(app.description);
  const { steps, notes } = parseInstallGuide(install);
  const latest = versions.find((version) => version.isLatest) ?? versions[0];
  const archive = versions.filter((version) => version.id !== latest?.id);
  const downloadPath = `/apps/${app.slug}/download`;

  return (
      <div className="container-page space-y-7 py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Apps", path: "/apps" },
          { name: app.category.name, path: `/category/${app.category.slug}` },
          { name: app.name },
        ]}
      />
      <JsonLd
        data={softwareApplicationJsonLd({
          name: app.name,
          slug: app.slug,
          seoTitle: app.seoTitle,
          metaDescription: app.metaDescription,
          developer: app.developer,
          packageName: app.packageName,
          version: app.version,
          fileSize: app.fileSize,
          androidRequirement: app.androidRequirement,
          modLabel: app.modLabel,
          rating: app.rating,
          ratingCount: app.ratingCount,
          iconUrl: app.iconUrl,
          screenshots,
          modFeatures,
          changelog: app.changelog,
          categoryName: app.category.name,
          createdAt: app.createdAt,
          updatedAt: app.updatedAt,
        })}
      />

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <img
            src={app.iconUrl}
            alt={`${app.name} icon`}
            width={96}
            height={96}
            className="h-20 w-20 shrink-0 rounded-[26%] shadow-icon sm:h-24 sm:w-24"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <ModBadge label={app.modLabel} />
              {app.isEditorsChoice && (
                <span className="rounded-full bg-violet-500 px-2 py-0.5 text-xs font-bold text-ink-50">Editor&apos;s pick</span>
              )}
              {app.isTopFeatured && (
                <span className="rounded-full bg-accent-500 px-2 py-0.5 text-xs font-bold text-white">Top featured</span>
              )}
            </div>
            <h1 className="mt-2 text-xl font-bold leading-snug tracking-tight text-ink-50 sm:text-2xl">{app.name}</h1>
            <p className="mt-1 text-sm font-medium text-ink-200">{app.seoTitle.replace(/\s*\(.*$/, "")}</p>
            <p className="mt-2 text-sm text-ink-400">
              by {app.developer} ·{" "}
              <Link href={`/category/${app.category.slug}`} className="text-accent-400 hover:text-accent-300 hover:underline">
                {app.category.name}
              </Link>
            </p>
            <Rating rating={app.rating} count={app.ratingCount} className="mt-2" />
            <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <StatTile label="Version" value={app.version} />
              <StatTile label="File size" value={app.fileSize} />
              <StatTile label="Requires" value={app.androidRequirement} />
              <StatTile label="Downloads" value={formatCount(app.downloadCount)} />
            </dl>
          </div>
        </div>

        <aside className="card p-4 lg:sticky lg:top-20" aria-label="Download summary">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-300">Download</h2>
          {latest ? (
            <>
              <p className="mt-2 text-xl font-bold leading-snug text-ink-50">{latest.versionLabel}</p>
              <p className="mt-1 text-xs text-ink-400">
                {latest.fileSize} · {latest.architecture || "Universal"} · {latest.modInfo}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-ink-300">No download links are available for this app right now.</p>
          )}
          <Link href={downloadPath} className="btn-primary mt-4 w-full py-3 text-base">
            <Icon name="download" size={20} />
            Download APK
          </Link>
          <ul className="mt-4 space-y-1.5 text-xs text-ink-400">
            <li className="flex items-center gap-2">
              <Icon name="check" size={14} className="shrink-0 text-accent-400" />
              {latest ? `Free external link (${hostOf(latest.externalDownloadUrl)})` : "External hosting"}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="check" size={14} className="shrink-0 text-accent-400" />
              Works on {app.androidRequirement.replace(/^Android\s+/i, "Android ")}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="check" size={14} className="shrink-0 text-accent-400" />
              {versions.length} version{versions.length === 1 ? "" : "s"} available
            </li>
          </ul>
          <Link href={`${downloadPath}#older-versions`} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent-400 hover:text-accent-300">
            Older versions
            <Icon name="arrow-right" size={14} />
          </Link>
        </aside>
      </section>

      {screenshots.length > 0 && (
        <section aria-labelledby="screenshots-title">
          <h2 id="screenshots-title" className="text-xl font-bold text-ink-50 sm:text-2xl">
            Screenshots
          </h2>
          <div className="mt-4">
            <ScreenshotGallery screenshots={screenshots} alt={app.name} />
          </div>
        </section>
      )}

      <section className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <section id="whats-in-this-version" aria-labelledby="whats-title">
            <h2 id="whats-title" className="text-xl font-bold text-ink-50 sm:text-2xl">
              What&apos;s in this version
            </h2>
            {modFeatures.length > 0 ? (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {modFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 rounded-xl border border-white/[50] bg-white/[40] p-3 text-sm leading-snug text-ink-100 backdrop-blur-lg">
                    <Icon name="check" size={16} className="mt-0.5 shrink-0 text-accent-400" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink-400">No feature list has been written for this version.</p>
            )}
            {app.changelog && (
              <div className="card mt-6 p-4 sm:p-5">
                <h3 className="text-base font-semibold text-ink-50">Changelog for {app.version}</h3>
                <div className="mt-2 text-sm">
                  <RichText text={app.changelog} className="[&_h2]:text-base [&_h3]:text-sm" />
                </div>
              </div>
            )}
          </section>

          <section id="installation" aria-labelledby="install-title">
            <h2 id="install-title" className="text-xl font-bold text-ink-50 sm:text-2xl">
              How to install {app.name}
            </h2>
            {steps.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {steps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-500/15 text-sm font-bold tabular-nums text-accent-300">
                      {index + 1}
                    </span>
                    <span className="pt-0.5 text-sm leading-relaxed text-ink-100">{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-ink-400">Installation notes have not been added for this app yet.</p>
            )}
            {notes.length > 0 && (
              <div className="alert alert-info mt-5 space-y-1">
                {notes.map((note) => (
                  <p key={note}>{note}</p>
                ))}
              </div>
            )}
          </section>

          <section id="about" aria-labelledby="about-title">
            <h2 id="about-title" className="text-xl font-bold text-ink-50 sm:text-2xl">
              About {app.name}
            </h2>
            <div className="mt-4">
              <RichText text={about} />
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start" aria-label="App specifications">
          <div className="card overflow-hidden">
            <h2 className="border-b border-white/[50] px-4 py-3 text-base font-bold text-ink-50">App specifications</h2>
            <table className="w-full text-sm">
              <caption className="sr-only">Specifications for {app.name}</caption>
              <tbody className="divide-y divide-white/[45]">
                <SpecRow label="App Name">{app.name}</SpecRow>
                <SpecRow label="Version">{app.version}</SpecRow>
                <SpecRow label="Developer">{app.developer}</SpecRow>
                <SpecRow label="Category">
                  <Link href={`/category/${app.category.slug}`} className="text-accent-400 hover:text-accent-300 hover:underline">
                    {app.category.name}
                  </Link>
                </SpecRow>
                <SpecRow label="Package Name">
                  {app.packageName ? <code className="rounded bg-white/[50] px-1 py-0.5 text-xs text-accent-300">{app.packageName}</code> : "Not provided"}
                </SpecRow>
                <SpecRow label="File Size">{app.fileSize}</SpecRow>
                <SpecRow label="Android Requirement">{app.androidRequirement}</SpecRow>
                <SpecRow label="Mod Features">
                  <span className="font-semibold text-accent-300">{app.modLabel}</span>
                  {modFeatures.length > 0 && (
                    <span className="text-ink-400"> · {modFeatures.length} unlocked feature{modFeatures.length === 1 ? "" : "s"}</span>
                  )}
                </SpecRow>
                <SpecRow label="Last Updated">{formatDate(app.updatedAt)}</SpecRow>
              </tbody>
            </table>
          </div>
          {archive.length > 0 && (
            <Link href={downloadPath} className="card mt-4 flex items-center gap-3 p-4 transition hover:border-white/75">
              <Icon name="layers" className="shrink-0 text-accent-400" />
              <span>
                <span className="block text-sm font-semibold text-ink-50">
                  {archive.length} older version{archive.length === 1 ? "" : "s"}
                </span>
                <span className="block text-xs text-ink-400">Previous releases remain available</span>
              </span>
            </Link>
          )}
        </aside>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <div className="flex items-end justify-between gap-4">
            <h2 id="related-title" className="text-xl font-bold text-ink-50 sm:text-2xl">
              {relatedSameCategory ? `More ${app.category.name} apps` : "Apps you may also like"}
            </h2>
            {relatedSameCategory ? (
              <Link href={`/category/${app.category.slug}`} className="shrink-0 text-sm font-medium text-accent-400 hover:text-accent-300">
                View all
              </Link>
            ) : (
              <Link href="/apps" className="shrink-0 text-sm font-medium text-accent-400 hover:text-accent-300">
                Browse all apps
              </Link>
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-4">
            {related.map((item) => (
              <AppCard key={item.id} app={item} />
            ))}
          </div>
        </section>
      )}

      <p className="text-xs text-ink-500">
        Version shown: {extractVersionToken(latest?.versionLabel ?? app.version) ?? app.version}. External download links
        open third-party hosting services in a new tab; this site does not host any files.
      </p>
    </div>
  );
}
