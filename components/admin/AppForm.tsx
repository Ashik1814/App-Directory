"use client";
import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { saveAppAction } from "@/lib/actions/app-actions";
import { Icon } from "@/components/Icons";
import { Panel } from "@/components/admin/ui";
import { ARCHITECTURES, EMPTY_ACTION_STATE } from "@/lib/types";
import type { AppFormInitial, VersionDraft } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

const SEO_TITLE_MAX = 70;
const META_MIN = 80;
const META_MAX = 180;
const SCREENSHOTS_MAX = 12;
const MOD_FEATURES_MAX = 30;

type CategoryOptionValue = { id: string; name: string };

type AppFormProps = {
  categories: CategoryOptionValue[];
  initial: AppFormInitial | null;
};

function lines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function isPreviewable(value: string): boolean {
  return /^(https?:\/\/|\/(?!\/))/.test(value.trim());
}

function blankVersion(key: string, isLatest: boolean): VersionDraft {
  return {
    key,
    id: null,
    versionLabel: "",
    fileSize: "",
    architecture: "",
    modInfo: "",
    externalDownloadUrl: "",
    mirrorDownloadUrl: "",
    isLatest,
  };
}

function Field({
  id,
  label,
  error,
  hint,
  counter,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  counter?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-ink-200">
          {label}
        </label>
        {counter}
      </div>
      {children}
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field-hint">{hint}</p>
      ) : null}
    </div>
  );
}

export function AppForm({ categories, initial }: AppFormProps) {
  const [state, formAction, pending] = useActionState(saveAppAction, EMPTY_ACTION_STATE);
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial?.slug));
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(initial?.metaDescription ?? "");
  const [iconUrl, setIconUrl] = useState(initial?.iconUrl ?? "");
  const [screenshotsText, setScreenshotsText] = useState((initial?.screenshots ?? []).join("\n"));
  const [featuresText, setFeaturesText] = useState((initial?.modFeatures ?? []).join("\n"));
  const [versions, setVersions] = useState<VersionDraft[]>(
    initial?.versions.length ? initial.versions : [blankVersion("new-1", true)],
  );
  const nextKey = useRef(1);

  const screenshots = useMemo(() => lines(screenshotsText), [screenshotsText]);
  const modFeatures = useMemo(() => lines(featuresText), [featuresText]);
  const screenshotPreviews = useMemo(() => screenshots.filter(isPreviewable).slice(0, SCREENSHOTS_MAX), [screenshots]);

  const latestIndex = Math.max(0, versions.findIndex((version) => version.isLatest));
  const versionsJson = JSON.stringify(
    versions.map((version, index) => ({
      id: version.id ?? "",
      versionLabel: version.versionLabel.trim(),
      fileSize: version.fileSize.trim(),
      architecture: version.architecture,
      modInfo: version.modInfo.trim(),
      externalDownloadUrl: version.externalDownloadUrl.trim(),
      mirrorDownloadUrl: version.mirrorDownloadUrl.trim(),
      isLatest: index === latestIndex,
    })),
  );

  function onNameChange(value: string) {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  function updateVersion(key: string, patch: Partial<VersionDraft>) {
    setVersions((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function setLatest(key: string) {
    setVersions((rows) => rows.map((row) => ({ ...row, isLatest: row.key === key })));
  }

  function addVersion() {
    nextKey.current += 1;
    setVersions((rows) => [...rows, blankVersion(`new-${nextKey.current}`, false)]);
  }

  function removeVersion(key: string) {
    setVersions((rows) => {
      if (rows.length <= 1) return rows;
      const remaining = rows.filter((row) => row.key !== key);
      return remaining.some((row) => row.isLatest) ? remaining : remaining.map((row, index) => ({ ...row, isLatest: index === 0 }));
    });
  }

  const fieldErrors = state.fieldErrors ?? {};
  const seoTitleState = seoTitle.length > SEO_TITLE_MAX ? "text-red-700" : "text-ink-400";
  const metaState = metaDescription.length < META_MIN || metaDescription.length > META_MAX ? "text-red-700" : "text-ink-400";

  return (
    <form action={formAction} className="grid items-start gap-6 lg:grid-cols-3">
      <input type="hidden" name="appId" value={initial?.id ?? ""} />
      <input type="hidden" name="screenshotsJson" value={JSON.stringify(screenshots)} />
      <input type="hidden" name="modFeaturesJson" value={JSON.stringify(modFeatures)} />
      <input type="hidden" name="versionsJson" value={versionsJson} />

      <div className="space-y-6 lg:col-span-2">
        {state.message && (
          <div className="alert alert-error" role="alert">
            <p className="flex gap-2">
              <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
              <span>{state.message}</span>
            </p>
          </div>
        )}

        <Panel title="Listing details" description="These fields appear on the card, the landing page and in search results">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="app-name" label="Name" error={fieldErrors.name} className="sm:col-span-2">
              <input
                id="app-name"
                name="name"
                value={name}
                onChange={(event) => onNameChange(event.target.value)}
                required
                maxLength={80}
                className="input"
                placeholder="ClipForge Video Editor"
              />
            </Field>

            <Field
              id="app-slug"
              label="URL slug"
              error={fieldErrors.slug}
              hint="Lower-case letters, numbers and dashes. It is filled in from the name; a duplicate gets a number suffix."
              className="sm:col-span-2"
            >
              <div className="flex items-center rounded-xl border border-ink-700 bg-ink-950 focus-within:border-accent-500 focus-within:ring-1 focus-within:ring-accent-500">
                <span className="pl-3 text-sm text-ink-500">/apps/</span>
                <input
                  id="app-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlug(event.target.value);
                    setSlugEdited(true);
                  }}
                  maxLength={100}
                  className="w-full bg-transparent px-2 py-2 text-sm text-ink-50 focus:outline-none"
                  placeholder="clipforge-video-editor"
                />
              </div>
            </Field>

            <Field id="app-developer" label="Developer" error={fieldErrors.developer}>
              <input id="app-developer" name="developer" defaultValue={initial?.developer ?? ""} required maxLength={80} className="input" placeholder="Northlight Labs" />
            </Field>

            <Field id="app-package" label="Package name" error={fieldErrors.packageName} hint="Optional Android package id">
              <input id="app-package" name="packageName" defaultValue={initial?.packageName ?? ""} maxLength={120} className="input" placeholder="com.example.clipforge" />
            </Field>

            <Field id="app-android" label="Android requirement" error={fieldErrors.androidRequirement}>
              <input id="app-android" name="androidRequirement" defaultValue={initial?.androidRequirement ?? ""} required maxLength={40} className="input" placeholder="Android 8.0+" />
            </Field>

            <Field id="app-mod-label" label="Mod label" error={fieldErrors.modLabel} hint="Short badge on the card and buttons">
              <input id="app-mod-label" name="modLabel" defaultValue={initial?.modLabel ?? ""} required maxLength={60} className="input" placeholder="Premium unlocked" />
            </Field>

            <Field
              id="app-seo-title"
              label="SEO title"
              error={fieldErrors.seoTitle}
              hint="Shown as the browser tab title and as the headline in search results."
              counter={
                <span className={cn("text-xs tabular-nums", seoTitleState)}>
                  {seoTitle.length}/{SEO_TITLE_MAX}
                </span>
              }
              className="sm:col-span-2"
            >
              <input
                id="app-seo-title"
                name="seoTitle"
                value={seoTitle}
                onChange={(event) => setSeoTitle(event.target.value)}
                required
                maxLength={70}
                className="input"
                placeholder="ClipForge Mod APK v3.2.1 (Premium Unlocked) for Android"
              />
            </Field>

            <Field
              id="app-meta"
              label="Meta description"
              error={fieldErrors.metaDescription}
              hint="The snippet under the headline in search results. 150-160 characters is the sweet spot."
              counter={
                <span className={cn("text-xs tabular-nums", metaState)}>
                  {metaDescription.length}/{META_MAX}
                </span>
              }
              className="sm:col-span-2"
            >
              <textarea
                id="app-meta"
                name="metaDescription"
                value={metaDescription}
                onChange={(event) => setMetaDescription(event.target.value)}
                required
                rows={3}
                maxLength={180}
                className="input resize-y"
                placeholder="Download ClipForge Mod APK v3.2.1 for Android: all premium tools unlocked, no watermark, 4K export and an ad-free editor."
              />
            </Field>

            <Field
              id="app-mod-features"
              label="Mod features"
              error={fieldErrors.modFeatures}
              hint="One feature per line. They appear as the checklist in the “What the mod unlocks” section."
              counter={
                <span className="text-xs tabular-nums text-ink-400">
                  {modFeatures.length}/{MOD_FEATURES_MAX}
                </span>
              }
              className="sm:col-span-2"
            >
              <textarea
                id="app-mod-features"
                value={featuresText}
                onChange={(event) => setFeaturesText(event.target.value)}
                rows={5}
                className="input resize-y"
                placeholder={"All premium tools unlocked\nNo watermark\n4K export without a subscription"}
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Icon and screenshots" description="Image URLs point to your own host or to files in the /public folder">
          <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-ink-700 bg-ink-950">
              {isPreviewable(iconUrl) ? (
                <img src={iconUrl} alt="Icon preview" width={80} height={80} className="h-full w-full object-cover" />
              ) : (
                <Icon name="layers" size={28} className="text-ink-400" />
              )}
            </div>
            <Field id="app-icon" label="Icon URL" error={fieldErrors.iconUrl} hint="Square image, at least 128 x 128 px">
              <input
                id="app-icon"
                name="iconUrl"
                value={iconUrl}
                onChange={(event) => setIconUrl(event.target.value)}
                required
                maxLength={600}
                className="input"
                placeholder="https://cdn.example.com/icons/clipforge.png or /icons/clipforge.svg"
              />
            </Field>
          </div>

          <Field
            id="app-screenshots"
            label="Screenshot URLs"
            error={fieldErrors.screenshots}
            hint="One URL per line, in display order. Up to 12 screenshots."
            counter={<span className="text-xs tabular-nums text-ink-400">{screenshots.length}/{SCREENSHOTS_MAX}</span>}
            className="mt-4"
          >
            <textarea
              id="app-screenshots"
              value={screenshotsText}
              onChange={(event) => setScreenshotsText(event.target.value)}
              rows={5}
              className="input resize-y font-mono text-xs"
              placeholder={"https://cdn.example.com/screens/clipforge-1.jpg\nhttps://cdn.example.com/screens/clipforge-2.jpg"}
            />
          </Field>
          {screenshotPreviews.length > 0 && (
            <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {screenshotPreviews.map((url, index) => (
                <li key={`${index}-${url}`}>
                  <img
                    src={url}
                    alt={`Screenshot ${index + 1}`}
                    loading="lazy"
                    width={56}
                    height={112}
                    className="h-28 w-14 shrink-0 rounded-lg border border-ink-700 object-cover"
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Description and installation">
          <div className="space-y-4">
            <Field
              id="app-about"
              label="Rich description"
              error={fieldErrors.aboutDescription}
              hint="Light markup is supported: ## Heading, - bullet, **bold**. Shown in the About section."
            >
              <textarea
                id="app-about"
                name="aboutDescription"
                defaultValue={initial?.aboutDescription ?? ""}
                required
                rows={12}
                className="input resize-y"
                placeholder="## What is ClipForge?\n\nClipForge is a timeline video editor..."
              />
            </Field>

            <Field
              id="app-install"
              label="Installation notes"
              error={fieldErrors.installGuide}
              hint="One step per line starting with a number: 1. Download the APK. Lines without a number become notes."
            >
              <textarea
                id="app-install"
                name="installGuide"
                defaultValue={initial?.installGuide ?? ""}
                required
                rows={8}
                className="input resize-y"
                placeholder={"1. Download the APK from the button above.\n2. Allow installation from this source in your phone's settings.\nNote: uninstall the Play Store version first."}
              />
            </Field>

            <Field id="app-changelog" label="What's new (changelog)" error={fieldErrors.changelog} hint="Optional, shown as What's in this version">
              <textarea id="app-changelog" name="changelog" defaultValue={initial?.changelog ?? ""} rows={5} className="input resize-y" placeholder={"- Fixed export crashes on Android 14\n- New transitions"} />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Download links"
          description="External File Link Manager: each row is one APK file on an external host. The row marked Latest is the primary download button."
          actions={
            <button type="button" onClick={addVersion} className="btn-secondary px-3 py-1.5 text-xs">
              <Icon name="plus" size={14} />
              Add link
            </button>
          }
        >
          {fieldErrors.versions && (
            <p className="field-error mb-3" role="alert">
              {fieldErrors.versions}
            </p>
          )}
          <div className="space-y-3">
            {versions.map((version, index) => (
              <fieldset key={version.key} className="rounded-xl border border-ink-800 bg-ink-950/60 p-3">
                <legend className="sr-only">Download link {index + 1}</legend>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink-200">
                    <input
                      type="checkbox"
                      checked={index === latestIndex}
                      onChange={() => setLatest(version.key)}
                      aria-label={`Latest version (link ${index + 1})`}
                      className="h-4 w-4 accent-emerald-500"
                    />
                    {index === latestIndex ? "Latest (primary download)" : `Older link ${index + 1}`}
                  </label>
                  <button
                    type="button"
                    onClick={() => removeVersion(version.key)}
                    disabled={versions.length <= 1}
                    className="btn-icon h-8 w-8"
                    title={versions.length <= 1 ? "Keep at least one download link" : "Remove this link"}
                    aria-label={versions.length <= 1 ? "Keep at least one download link" : `Remove link ${index + 1}`}
                  >
                    <Icon name="x" size={16} />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  <input
                    aria-label="Version label"
                    value={version.versionLabel}
                    onChange={(event) => updateVersion(version.key, { versionLabel: event.target.value })}
                    placeholder="v3.2.1 (Mod)"
                    maxLength={120}
                    className="input"
                  />
                  <input
                    aria-label="File size"
                    value={version.fileSize}
                    onChange={(event) => updateVersion(version.key, { fileSize: event.target.value })}
                    placeholder="86 MB"
                    maxLength={40}
                    className="input"
                  />
                  <select
                    aria-label="Architecture"
                    value={version.architecture}
                    onChange={(event) => updateVersion(version.key, { architecture: event.target.value })}
                    className="input"
                  >
                    <option value="">Any architecture</option>
                    {ARCHITECTURES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label="Mod info"
                    value={version.modInfo}
                    onChange={(event) => updateVersion(version.key, { modInfo: event.target.value })}
                    placeholder="Mod info: premium unlocked, no ads"
                    maxLength={80}
                    className="input sm:col-span-2 xl:col-span-3"
                  />
                  <input
                    aria-label="Download URL"
                    type="url"
                    value={version.externalDownloadUrl}
                    onChange={(event) => updateVersion(version.key, { externalDownloadUrl: event.target.value })}
                    placeholder="https://host.example.com/clipforge-3.2.1.apk"
                    maxLength={600}
                    required
                    className="input sm:col-span-2"
                  />
                  <input
                    aria-label="Mirror URL (optional)"
                    type="url"
                    value={version.mirrorDownloadUrl}
                    onChange={(event) => updateVersion(version.key, { mirrorDownloadUrl: event.target.value })}
                    placeholder="Mirror URL (optional)"
                    maxLength={600}
                    className="input sm:col-span-2 xl:col-span-1"
                  />
                </div>
              </fieldset>
            ))}
          </div>
          <p className="field-hint mt-3">Add unlimited rows: every version stays downloadable, and the download page lists them from newest to oldest.</p>
        </Panel>
      </div>

      <div className="space-y-6 lg:sticky lg:top-24">
        <Panel title="Publishing">
          <div className="space-y-4">
            <Field id="app-category" label="Category" error={fieldErrors.categoryId}>
              <select id="app-category" name="categoryId" defaultValue={initial?.categoryId ?? ""} required className="input">
                <option value="" disabled>
                  Choose a category
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>

            <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-100">
              <input type="checkbox" name="isPublished" defaultChecked={initial?.isPublished ?? true} className="mt-0.5 h-4 w-4 accent-emerald-500" />
              <span>
                <span className="font-semibold">Published</span>
                <span className="block text-xs text-ink-400">Visible in the catalog, search and sitemap. Unchecked keeps it as a draft.</span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-100">
              <input type="checkbox" name="isTopFeatured" defaultChecked={initial?.isTopFeatured ?? false} className="mt-0.5 h-4 w-4 accent-emerald-500" />
              <span>
                <span className="font-semibold">Top featured</span>
                <span className="block text-xs text-ink-400">Shown in the featured strip on the home page and catalog.</span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-100">
              <input type="checkbox" name="isEditorsChoice" defaultChecked={initial?.isEditorsChoice ?? false} className="mt-0.5 h-4 w-4 accent-emerald-500" />
              <span>
                <span className="font-semibold">Editor&rsquo;s choice</span>
                <span className="block text-xs text-ink-400">Marks the card as a pick of the editors.</span>
              </span>
            </label>
          </div>
        </Panel>

        <Panel title="Listing stats" description="Shown on the card and in the rating markup">
          <div className="grid grid-cols-2 gap-3">
            <Field id="app-rating" label="Rating" error={fieldErrors.rating}>
              <input id="app-rating" name="rating" type="number" min={0} max={5} step={0.1} defaultValue={initial?.rating ?? 4.5} required className="input" />
            </Field>
            <Field id="app-rating-count" label="Rating count" error={fieldErrors.ratingCount}>
              <input
                id="app-rating-count"
                name="ratingCount"
                type="number"
                min={0}
                step={1}
                defaultValue={initial?.ratingCount ?? 0}
                required
                className="input"
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Save">
          <div className="space-y-3">
            <button type="submit" disabled={pending} className="btn-primary w-full py-2.5">
              <Icon name="check" size={18} />
              {pending ? "Saving…" : initial ? "Save changes" : "Create app"}
            </button>
            <Link href="/admin/apps" className="btn-secondary w-full">
              Cancel
            </Link>
            <p className="field-hint">Saving refreshes the home page, the catalog, the app page, the download page, its category and the sitemap.</p>
          </div>
        </Panel>
      </div>
    </form>
  );
}
