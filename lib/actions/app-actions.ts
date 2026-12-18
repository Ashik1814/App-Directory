"use server";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { getSession, hasPermission } from "@/lib/auth";
import type { Permission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/revalidate";
import { addVersionSchema, appFormSchema, flattenIssues, isValidSlug } from "@/lib/validation";
import { extractVersionToken, joinDescription, slugify } from "@/lib/utils";
import type { ActionState } from "@/lib/types";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function flag(formData: FormData, key: string): boolean {
  const value = text(formData, key);
  return value === "on" || value === "true";
}

function parseJsonField(formData: FormData, key: string): unknown {
  const raw = text(formData, key);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

async function guard(permission: Permission): Promise<ActionState | null> {
  const session = await getSession();
  if (!session) return { ok: false, message: "Your session has expired. Sign in again." };
  if (!hasPermission(session.role, permission)) {
    return { ok: false, message: "Your account is not allowed to perform this action." };
  }
  return null;
}

async function requirePermissionOrRedirect(permission: Permission): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!hasPermission(session.role, permission)) redirect("/admin");
}

async function uniqueAppSlug(base: string, excludeId: string | null): Promise<string> {
  const candidate = base || "app";
  const rows = await prisma.app.findMany({
    where: { slug: { startsWith: candidate }, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    select: { slug: true },
  });
  const taken = new Set(rows.map((row) => row.slug));
  if (!taken.has(candidate)) return candidate;
  for (let index = 2; index <= 999; index += 1) {
    const next = `${candidate}-${index}`;
    if (!taken.has(next)) return next;
  }
  return `${candidate}-${Date.now().toString(36)}`;
}

type VersionRow = {
  id: string | null;
  versionLabel: string;
  fileSize: string;
  architecture: string | null;
  modInfo: string;
  externalDownloadUrl: string;
  mirrorDownloadUrl: string | null;
  isLatest: boolean;
};

async function syncAppVersionFields(tx: Prisma.TransactionClient, appId: string): Promise<void> {
  const latest =
    (await tx.appVersion.findFirst({ where: { appId, isLatest: true }, orderBy: { releasedAt: "desc" } })) ??
    (await tx.appVersion.findFirst({ where: { appId }, orderBy: { releasedAt: "desc" } }));
  if (!latest) return;
  await tx.app.update({
    where: { id: appId },
    data: { version: extractVersionToken(latest.versionLabel) ?? latest.versionLabel, fileSize: latest.fileSize },
  });
}

async function loadAppContext(appId: string) {
  return prisma.app.findUnique({
    where: { id: appId },
    select: { id: true, slug: true, category: { select: { slug: true } } },
  });
}

export async function saveAppAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await guard("apps:write");
  if (denied) return denied;

  const input = {
    appId: text(formData, "appId"),
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    seoTitle: text(formData, "seoTitle"),
    metaDescription: text(formData, "metaDescription"),
    developer: text(formData, "developer"),
    packageName: text(formData, "packageName"),
    androidRequirement: text(formData, "androidRequirement"),
    modLabel: text(formData, "modLabel"),
    rating: Number(text(formData, "rating") || "4.5"),
    ratingCount: Number(text(formData, "ratingCount") || "0"),
    iconUrl: text(formData, "iconUrl"),
    screenshots: parseJsonField(formData, "screenshotsJson"),
    modFeatures: parseJsonField(formData, "modFeaturesJson"),
    aboutDescription: text(formData, "aboutDescription"),
    installGuide: text(formData, "installGuide"),
    changelog: text(formData, "changelog"),
    categoryId: text(formData, "categoryId"),
    isEditorsChoice: flag(formData, "isEditorsChoice"),
    isTopFeatured: flag(formData, "isTopFeatured"),
    isPublished: flag(formData, "isPublished"),
    versions: parseJsonField(formData, "versionsJson"),
  };
  const parsed = appFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields and save again.", fieldErrors: flattenIssues(parsed.error) };
  }
  const data = parsed.data;

  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) {
    return { ok: false, message: "Choose a valid category.", fieldErrors: { categoryId: "This category no longer exists. Pick another one." } };
  }

  const existing = data.appId
    ? await prisma.app.findUnique({ where: { id: data.appId }, include: { category: { select: { slug: true } } } })
    : null;
  if (data.appId && !existing) {
    return { ok: false, message: "This app was deleted in another tab. Go back to the Apps list." };
  }

  const baseSlug = slugify(data.slug || data.name);
  if (!baseSlug || !isValidSlug(baseSlug)) {
    return {
      ok: false,
      message: "Could not create a URL slug from this name.",
      fieldErrors: { slug: "Use lowercase letters, numbers and dashes, for example: capcut-mod-apk" },
    };
  }
  const slug = await uniqueAppSlug(baseSlug, existing?.id ?? null);

  const latestIndex = Math.max(0, data.versions.findIndex((version) => version.isLatest));
  const rows: VersionRow[] = data.versions.map((version, index) => ({
    id: version.id || null,
    versionLabel: version.versionLabel,
    fileSize: version.fileSize,
    architecture: version.architecture || null,
    modInfo: version.modInfo,
    externalDownloadUrl: version.externalDownloadUrl,
    mirrorDownloadUrl: version.mirrorDownloadUrl || null,
    isLatest: index === latestIndex,
  }));
  const keepIds = rows.flatMap((row) => (row.id ? [row.id] : []));

  const latestRow = rows[latestIndex] ?? rows[0];
  const appData = {
    slug,
    name: data.name,
    seoTitle: data.seoTitle,
    metaDescription: data.metaDescription,
    developer: data.developer,
    packageName: data.packageName || null,
    version: extractVersionToken(latestRow.versionLabel) ?? latestRow.versionLabel,
    fileSize: latestRow.fileSize,
    androidRequirement: data.androidRequirement,
    modLabel: data.modLabel,
    isEditorsChoice: data.isEditorsChoice,
    isTopFeatured: data.isTopFeatured,
    isPublished: data.isPublished,
    rating: data.rating,
    ratingCount: data.ratingCount,
    iconUrl: data.iconUrl,
    screenshotsJson: JSON.stringify(data.screenshots),
    modFeaturesJson: JSON.stringify(data.modFeatures),
    description: joinDescription(data.aboutDescription, data.installGuide),
    changelog: data.changelog || null,
    categoryId: category.id,
  };

  let savedId = "";
  let savedSlug = "";
  try {
    const saved = await prisma.$transaction(async (tx) => {
      const app = existing
        ? await tx.app.update({ where: { id: existing.id }, data: appData })
        : await tx.app.create({ data: appData });
      await tx.appVersion.deleteMany({
        where: keepIds.length ? { appId: app.id, id: { notIn: keepIds } } : { appId: app.id },
      });
      for (const row of rows) {
        const { id, ...versionData } = row;
        if (id) {
          await tx.appVersion.updateMany({ where: { id, appId: app.id }, data: versionData });
        } else {
          await tx.appVersion.create({ data: { ...versionData, appId: app.id } });
        }
      }
      await syncAppVersionFields(tx, app.id);
      return app;
    });
    savedId = saved.id;
    savedSlug = saved.slug;
  } catch (error) {
    console.error("saveAppAction failed:", error);
    return {
      ok: false,
      message: "The app could not be saved because of a database error. Try again and check the server log if it keeps failing.",
    };
  }

  revalidateCatalog({
    appSlugs: [savedSlug, existing?.slug ?? null],
    categorySlugs: [category.slug, existing?.category.slug ?? null],
  });
  redirect(`/admin/apps/${savedId}/edit?saved=1`);
}

export async function togglePublishAction(appId: string): Promise<void> {
  await requirePermissionOrRedirect("apps:write");
  const app = await prisma.app.findUnique({
    where: { id: appId },
    select: { isPublished: true, slug: true, category: { select: { slug: true } } },
  });
  if (!app) redirect("/admin/apps");
  await prisma.app.update({ where: { id: appId }, data: { isPublished: !app.isPublished } });
  revalidateCatalog({ appSlugs: [app.slug], categorySlugs: [app.category.slug] });
}

export async function toggleFeaturedAction(appId: string): Promise<void> {
  await requirePermissionOrRedirect("apps:write");
  const app = await prisma.app.findUnique({
    where: { id: appId },
    select: { isTopFeatured: true, slug: true, category: { select: { slug: true } } },
  });
  if (!app) redirect("/admin/apps");
  await prisma.app.update({ where: { id: appId }, data: { isTopFeatured: !app.isTopFeatured } });
  revalidateCatalog({ appSlugs: [app.slug], categorySlugs: [app.category.slug] });
}

export async function deleteAppAction(appId: string): Promise<void> {
  await requirePermissionOrRedirect("apps:delete");
  const app = await prisma.app.findUnique({ where: { id: appId }, select: { slug: true } });
  if (!app) redirect("/admin/apps?deleted=1");
  await prisma.app.delete({ where: { id: appId } });
  revalidateCatalog({ appSlugs: [app.slug] });
  redirect("/admin/apps?deleted=1");
}

export async function addVersionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await guard("apps:write");
  if (denied) return denied;

  const parsed = addVersionSchema.safeParse({
    appId: text(formData, "appId"),
    versionLabel: text(formData, "versionLabel"),
    fileSize: text(formData, "fileSize"),
    architecture: text(formData, "architecture"),
    modInfo: text(formData, "modInfo"),
    externalDownloadUrl: text(formData, "externalDownloadUrl"),
    mirrorDownloadUrl: text(formData, "mirrorDownloadUrl"),
    isLatest: flag(formData, "isLatest"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: flattenIssues(parsed.error) };
  }
  const data = parsed.data;
  const app = await loadAppContext(data.appId);
  if (!app) return { ok: false, message: "This app no longer exists." };

  try {
    await prisma.$transaction(async (tx) => {
      if (data.isLatest) {
        await tx.appVersion.updateMany({ where: { appId: app.id, isLatest: true }, data: { isLatest: false } });
      }
      await tx.appVersion.create({
        data: {
          appId: app.id,
          versionLabel: data.versionLabel,
          fileSize: data.fileSize,
          architecture: data.architecture || null,
          modInfo: data.modInfo,
          externalDownloadUrl: data.externalDownloadUrl,
          mirrorDownloadUrl: data.mirrorDownloadUrl || null,
          isLatest: data.isLatest,
        },
      });
      await syncAppVersionFields(tx, app.id);
    });
  } catch (error) {
    console.error("addVersionAction failed:", error);
    return { ok: false, message: "The link could not be added because of a database error. Please try again." };
  }

  revalidateCatalog({ appSlugs: [app.slug], categorySlugs: [app.category.slug] });
  redirect(`/admin/apps/${app.id}/versions?saved=1`);
}

export async function setLatestVersionAction(appId: string, versionId: string): Promise<void> {
  await requirePermissionOrRedirect("apps:write");
  const app = await loadAppContext(appId);
  if (!app) redirect("/admin/apps");
  await prisma.$transaction(async (tx) => {
    await tx.appVersion.updateMany({ where: { appId, isLatest: true }, data: { isLatest: false } });
    await tx.appVersion.updateMany({ where: { id: versionId, appId }, data: { isLatest: true } });
    await syncAppVersionFields(tx, appId);
  });
  revalidateCatalog({ appSlugs: [app.slug], categorySlugs: [app.category.slug] });
  redirect(`/admin/apps/${appId}/versions?saved=1`);
}

export async function deleteVersionAction(appId: string, versionId: string): Promise<void> {
  await requirePermissionOrRedirect("apps:write");
  const app = await loadAppContext(appId);
  if (!app) redirect("/admin/apps");
  const version = await prisma.appVersion.findFirst({ where: { id: versionId, appId }, select: { id: true } });
  if (!version) redirect(`/admin/apps/${appId}/versions`);

  const total = await prisma.appVersion.count({ where: { appId } });
  if (total <= 1) {
    const message = encodeURIComponent("Keep at least one download link: add the new link before removing the old one.");
    redirect(`/admin/apps/${appId}/versions?error=${message}`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.appVersion.delete({ where: { id: versionId } });
    const hasLatest = await tx.appVersion.count({ where: { appId, isLatest: true } });
    if (hasLatest === 0) {
      const newest = await tx.appVersion.findFirst({ where: { appId }, orderBy: { releasedAt: "desc" } });
      if (newest) await tx.appVersion.update({ where: { id: newest.id }, data: { isLatest: true } });
    }
    await syncAppVersionFields(tx, appId);
  });
  revalidateCatalog({ appSlugs: [app.slug], categorySlugs: [app.category.slug] });
  redirect(`/admin/apps/${appId}/versions?saved=1`);
}
