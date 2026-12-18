import { PrismaClient } from "@prisma/client";
import { formatDate, joinDescription } from "../lib/utils";
import { appFormSchema } from "../lib/validation";
import { writeAppAssets, type GeneratedAssets } from "./seed-assets";
import { APPS, CATEGORIES, type SeedApp, type SeedVersion } from "./seed-data";

const prisma = new PrismaClient();
const DRY_RUN = process.argv.includes("--dry-run");

const DAY_MS = 86_400_000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);

const primaryUrl = (slug: string, version: string) => `https://example.com/apk/${slug}/${version}/${slug}-${version}.apk`;
const mirrorUrl = (slug: string, version: string) => `https://example.org/mirror/${slug}/${version}/${slug}-${version}.apk`;

const versionLabel = (version: SeedVersion) => `${version.version} (${version.arch})`;

function fill(text: string, app: SeedApp, latest: SeedVersion): string {
  return text.replace(/\{size\}/g, latest.size).replace(/\{android\}/g, app.android);
}

function buildDescription(app: SeedApp, latest: SeedVersion): string {
  const versions = app.versions.map((version) => `${version.version} (${version.size})`).join(", ");
  return [
    `## ${app.name} ${app.modLabel} for Android`,
    app.summary,
    "### Key facts",
    `- **Package name:** ${app.packageName}`,
    `- **Developer:** ${app.developer}`,
    `- **Latest version:** ${versionLabel(latest)}, ${latest.size}`,
    `- **Requires:** ${app.android}`,
    `- **Mod label:** ${app.modLabel}`,
    "## What the mod unlocks",
    ...app.features.map((feature) => `- ${feature}`),
    `## Why ${app.name} stands out`,
    ...app.highlights,
    "## Who it is for",
    app.audience,
    "## Performance and requirements",
    fill(app.performance, app, latest),
    "## Downloads and older versions",
    `The download page lists every build kept for this app: ${versions}. Older builds stay available for phones that cannot run the latest release or for features that were removed later.`,
  ].join("\n\n");
}

function buildInstallGuide(app: SeedApp, latest: SeedVersion): string {
  return [
    `1. Download the ${app.name} ${latest.version} APK from the download page of this listing; use the mirror button when the primary host is slow or over its quota.`,
    `2. If the Play Store version of ${app.name} is on the phone, uninstall it first: Android refuses to install over a different signature.`,
    `3. Tap the downloaded file in the browser's download list or in a file manager. When Android asks, allow "Install unknown apps" for that app, then confirm with Install.`,
    `4. Open ${app.name} when the installation finishes and ${app.firstRun}`,
    `5. Revoke the "Install unknown apps" permission afterwards so other apps cannot use it without you knowing.`,
    `If the installer says "App not installed", check that the phone runs ${app.android} or newer and that the architecture (${latest.arch}) matches the device.`,
    "Google Play Protect may warn that the app comes from outside the store. This build is not verified by Google, so scan the APK before installing it.",
    ...app.notes,
  ].join("\n");
}

function buildChangelog(app: SeedApp, latest: SeedVersion): string {
  return [
    `## What's new in ${latest.version}`,
    ...app.changelog.map((entry) => `- ${entry}`),
    `Released ${formatDate(daysAgo(latest.daysAgo))} · ${latest.size} · ${latest.modInfo}`,
  ].join("\n");
}

function assetUrls(app: SeedApp): GeneratedAssets {
  return {
    iconUrl: `/icons/${app.slug}.svg`,
    screenshots: app.screens.map((_screen, index) => `/screenshots/${app.slug}-${index + 1}.svg`),
  };
}

type PreparedApp = {
  app: SeedApp;
  assets: GeneratedAssets;
  description: string;
  installGuide: string;
  changelog: string;
};

function prepare(app: SeedApp): PreparedApp {
  const latest = app.versions[0];
  const assets = DRY_RUN ? assetUrls(app) : writeAppAssets({ slug: app.slug, name: app.name, palette: app.palette, screens: app.screens });
  return {
    app,
    assets,
    description: buildDescription(app, latest),
    installGuide: buildInstallGuide(app, latest),
    changelog: buildChangelog(app, latest),
  };
}

function formInput(prepared: PreparedApp, categoryId: string) {
  const { app, assets, description, installGuide, changelog } = prepared;
  return {
    appId: "",
    name: app.name,
    slug: app.slug,
    seoTitle: app.seoTitle,
    metaDescription: app.metaDescription,
    developer: app.developer,
    packageName: app.packageName,
    androidRequirement: app.android,
    modLabel: app.modLabel,
    rating: app.rating,
    ratingCount: app.ratingCount,
    iconUrl: assets.iconUrl,
    screenshots: assets.screenshots,
    modFeatures: app.features,
    aboutDescription: description,
    installGuide,
    changelog,
    categoryId,
    isEditorsChoice: Boolean(app.editorsChoice),
    isTopFeatured: Boolean(app.topFeatured),
    isPublished: app.published !== false,
    versions: app.versions.map((version, index) => ({
      id: "",
      versionLabel: versionLabel(version),
      fileSize: version.size,
      architecture: version.arch,
      modInfo: version.modInfo,
      externalDownloadUrl: primaryUrl(app.slug, version.version),
      mirrorDownloadUrl: version.mirror === false ? "" : mirrorUrl(app.slug, version.version),
      isLatest: index === 0,
    })),
  };
}

function validateSeed(prepared: PreparedApp, categoryId: string) {
  const result = appFormSchema.safeParse(formInput(prepared, categoryId));
  if (!result.success) {
    const details = result.error.issues.map((issue) => `${issue.path.join(".") || "form"}: ${issue.message}`).join("; ");
    throw new Error(`${prepared.app.name}: seed data does not pass the admin validation schema (${details}).`);
  }
  return result.data;
}

async function seedApp(prepared: PreparedApp, categoryId: string): Promise<number> {
  const { app } = prepared;
  const parsed = validateSeed(prepared, categoryId);

  const latest = app.versions[0];
  const isPublished = app.published !== false;
  const data = {
    name: app.name,
    seoTitle: parsed.seoTitle,
    metaDescription: parsed.metaDescription,
    developer: app.developer,
    packageName: app.packageName,
    version: `v${latest.version}`,
    fileSize: latest.size,
    androidRequirement: app.android,
    modLabel: app.modLabel,
    isEditorsChoice: Boolean(app.editorsChoice),
    isTopFeatured: Boolean(app.topFeatured),
    rating: app.rating,
    ratingCount: app.ratingCount,
    downloadCount: app.downloads,
    iconUrl: prepared.assets.iconUrl,
    screenshotsJson: JSON.stringify(prepared.assets.screenshots),
    modFeaturesJson: JSON.stringify(parsed.modFeatures),
    description: joinDescription(parsed.aboutDescription, parsed.installGuide),
    changelog: parsed.changelog || null,
    categoryId,
    isPublished,
    createdAt: daysAgo(app.createdDaysAgo),
    updatedAt: daysAgo(app.updatedDaysAgo),
  };

  let created = 0;
  await prisma.$transaction(async (tx) => {
    const row = await tx.app.upsert({
      where: { slug: app.slug },
      update: data,
      create: { ...data, slug: app.slug },
    });
    await tx.appVersion.deleteMany({ where: { appId: row.id } });
    for (const [index, version] of parsed.versions.entries()) {
      await tx.appVersion.create({
        data: {
          appId: row.id,
          versionLabel: version.versionLabel,
          fileSize: version.fileSize,
          architecture: version.architecture || null,
          modInfo: version.modInfo,
          externalDownloadUrl: version.externalDownloadUrl,
          mirrorDownloadUrl: version.mirrorDownloadUrl || null,
          isLatest: index === 0 || version.isLatest,
          releasedAt: daysAgo(app.versions[index].daysAgo),
        },
      });
      created += 1;
    }
  });
  return created;
}

async function main() {
  const prepared = APPS.map(prepare);

  const problems: string[] = [];
  for (const { app } of prepared) {
    if (app.seoTitle.length > 70) problems.push(`${app.name}: seoTitle has ${app.seoTitle.length} characters (max 70).`);
    if (app.metaDescription.length < 150 || app.metaDescription.length > 160) {
      problems.push(`${app.name}: metaDescription has ${app.metaDescription.length} characters (aim for 150-160).`);
    }
  }
  for (const { app } of prepared) {
    console.log(`${app.slug.padEnd(15)} seoTitle ${String(app.seoTitle.length).padStart(2)}  metaDescription ${String(app.metaDescription.length).padStart(3)}  versions ${app.versions.length}`);
  }
  if (problems.length) throw new Error(`SEO lengths need a fix:\n- ${problems.join("\n- ")}`);

  const categoryIds = new Map<string, string>();
  for (const category of CATEGORIES) {
    const data = { name: category.name, iconName: category.iconName, updatedAt: daysAgo(category.updatedDaysAgo) };
    const row = DRY_RUN
      ? { id: `dry-${category.slug}` }
      : await prisma.category.upsert({
          where: { slug: category.slug },
          update: data,
          create: { ...data, slug: category.slug, createdAt: daysAgo(1100) },
        });
    categoryIds.set(category.slug, row.id);
  }

  let versionRows = 0;
  for (const item of prepared) {
    const categoryId = categoryIds.get(item.app.category);
    if (!categoryId) throw new Error(`${item.app.name}: unknown category "${item.app.category}".`);
    if (DRY_RUN) {
      validateSeed(item, categoryId);
      versionRows += item.app.versions.length;
    } else {
      versionRows += await seedApp(item, categoryId);
    }
  }

  const published = APPS.filter((app) => app.published !== false).length;
  const assetFiles = DRY_RUN ? 0 : APPS.length * 4;
  console.log(
    DRY_RUN
      ? `Dry run OK: ${CATEGORIES.length} categories, ${APPS.length} apps (${published} published, ${APPS.length - published} draft), ${versionRows} version links.`
      : `Seeded ${CATEGORIES.length} categories, ${APPS.length} apps (${published} published, ${APPS.length - published} draft), ${versionRows} version links and ${assetFiles} SVG assets.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
