import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { ADMIN_PAGE_SIZE, CATALOG_CACHE_TAG, containsFilter, PAGE_SIZE, parsePage, parseSort, parseView, paramString } from "./catalog";
import { parseJsonArray, splitDescription } from "./utils";
import type { AdminCategory, AppFormInitial, FeaturedApp, SortKey } from "./types";

export { ADMIN_PAGE_SIZE, PAGE_SIZE, parsePage, parseSort, parseView, paramString };
export type { SortKey };

export const appCardSelect = {
  id: true,
  slug: true,
  name: true,
  developer: true,
  version: true,
  fileSize: true,
  androidRequirement: true,
  modLabel: true,
  rating: true,
  ratingCount: true,
  downloadCount: true,
  iconUrl: true,
  isEditorsChoice: true,
  isTopFeatured: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.AppSelect;

export type AppCardData = Prisma.AppGetPayload<{ select: typeof appCardSelect }>;

export const categorySelect = {
  id: true,
  name: true,
  slug: true,
  iconName: true,
} satisfies Prisma.CategorySelect;

export type CategoryData = Prisma.CategoryGetPayload<{ select: typeof categorySelect }>;

const SORT_ORDER: Record<SortKey, Prisma.AppOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }],
  downloads: [{ downloadCount: "desc" }],
  rating: [{ rating: "desc" }, { ratingCount: "desc" }],
  updated: [{ updatedAt: "desc" }],
};

const CATALOG_CACHE: { tags: string[]; revalidate: number } = { tags: [CATALOG_CACHE_TAG], revalidate: 300 };

export const getCategories = unstable_cache(
  async (): Promise<CategoryData[]> => prisma.category.findMany({ select: categorySelect, orderBy: { name: "asc" } }),
  ["categories"],
  CATALOG_CACHE
);

export async function getSafeCategories(): Promise<CategoryData[]> {
  try {
    return await getCategories();
  } catch (error) {
    console.error("Could not load categories for the site chrome:", error);
    return [];
  }
}

export const getFeaturedApps = unstable_cache(async (limit = 10): Promise<FeaturedApp[]> => {
  const rows = await prisma.app.findMany({
    where: { isPublished: true, isTopFeatured: true },
    orderBy: [{ downloadCount: "desc" }, { name: "asc" }],
    take: limit,
    select: { slug: true, name: true, iconUrl: true, modLabel: true, version: true, category: { select: { name: true } } },
  });
  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    iconUrl: row.iconUrl,
    modLabel: row.modLabel,
    version: row.version,
    categoryName: row.category.name,
  }));
}, ["featured-apps"], CATALOG_CACHE);

export type CatalogQuery = { sort: SortKey; page: number; category?: string | null; games?: boolean };

const GAME_CATEGORY_WHERE: Prisma.CategoryWhereInput = {
  OR: [{ slug: containsFilter("game") }, { name: containsFilter("Game") }],
};

export const getApps = unstable_cache(async ({ sort, page, category, games = false }: CatalogQuery) => {
  const categoryWhere: Prisma.CategoryWhereInput | null = category ? { slug: category } : games ? GAME_CATEGORY_WHERE : null;
  const where: Prisma.AppWhereInput = {
    isPublished: true,
    ...(categoryWhere ? { category: categoryWhere } : {}),
  };
  const [total, apps] = await Promise.all([
    prisma.app.count({ where }),
    prisma.app.findMany({
      where,
      select: appCardSelect,
      orderBy: SORT_ORDER[sort],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return { apps, total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}, ["apps"], CATALOG_CACHE);

export type AppDetail = NonNullable<Awaited<ReturnType<typeof getAppBySlug>>>;

const findAppBySlug = async (slug: string) => {
  const app = await prisma.app.findUnique({ where: { slug }, include: { category: true } });
  return app && app.isPublished ? app : null;
};

export const getAppBySlug = cache(findAppBySlug);

export async function getAppVersions(appId: string) {
  return prisma.appVersion.findMany({
    where: { appId },
    orderBy: [{ isLatest: "desc" }, { releasedAt: "desc" }],
  });
}

export async function getRelatedApps({ categoryId, excludeId, limit = 6 }: { categoryId: string; excludeId: string; limit?: number }) {
  const same = await prisma.app.findMany({
    where: { isPublished: true, categoryId, NOT: { id: excludeId } },
    select: appCardSelect,
    orderBy: [{ downloadCount: "desc" }, { name: "asc" }],
    take: limit,
  });
  const others =
    same.length > 0
      ? []
      : await prisma.app.findMany({
          where: { isPublished: true, AND: [{ categoryId: { not: categoryId } }, { id: { not: excludeId } }] },
          select: appCardSelect,
          orderBy: [{ downloadCount: "desc" }, { name: "asc" }],
          take: limit,
        });
  return { apps: [...same, ...others], sameCategoryOnly: others.length === 0 };
}

const findCategoryBySlug = async (slug: string) =>
  prisma.category.findUnique({
    where: { slug },
    include: { _count: { select: { apps: { where: { isPublished: true } } } } },
  });

export const getCategoryBySlug = unstable_cache(findCategoryBySlug, ["category-by-slug"], CATALOG_CACHE);

export async function getCategoriesWithSampleApps(limit = 4) {
  const rows = await prisma.app.findMany({
    where: { isPublished: true },
    select: { name: true, slug: true, category: { select: { slug: true } } },
    orderBy: [{ downloadCount: "desc" }, { name: "asc" }],
  });
  const samples = new Map<string, Array<{ name: string; slug: string }>>();
  for (const row of rows) {
    const list = samples.get(row.category.slug) ?? [];
    if (list.length < limit) list.push({ name: row.name, slug: row.slug });
    samples.set(row.category.slug, list);
  }
  return samples;
}

export async function getCategoryApps(categoryId: string) {
  return prisma.app.findMany({
    where: { isPublished: true, categoryId },
    select: appCardSelect,
    orderBy: [{ downloadCount: "desc" }],
  });
}

export const getGamesApps = unstable_cache(async () =>
  prisma.app.findMany({
    where: { isPublished: true, category: GAME_CATEGORY_WHERE },
    select: appCardSelect,
    orderBy: [{ downloadCount: "desc" }],
  }),
  ["games-apps"],
  CATALOG_CACHE
);

export const getPublicCategoriesWithCounts = unstable_cache(async () =>
  prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { apps: { where: { isPublished: true } } } } },
  }),
  ["public-categories-with-counts"],
  CATALOG_CACHE
);

export const searchApps = unstable_cache(async (query: string, limit = 48) => {
  const q = query.trim();
  if (q.length < 1) return [];
  return prisma.app.findMany({
    where: {
      isPublished: true,
      OR: [
        { name: containsFilter(q) },
        { seoTitle: containsFilter(q) },
        { developer: containsFilter(q) },
        { packageName: containsFilter(q) },
        { modLabel: containsFilter(q) },
      ],
    },
    select: appCardSelect,
    orderBy: [{ ratingCount: "desc" }],
    take: limit,
  });
}, ["search-apps"], CATALOG_CACHE);

export const getCatalogStats = unstable_cache(async () => {
  const [appCount, downloads, categoryCount] = await Promise.all([
    prisma.app.count({ where: { isPublished: true } }),
    prisma.app.aggregate({ where: { isPublished: true }, _sum: { downloadCount: true } }),
    prisma.category.count(),
  ]);
  return {
    appCount,
    totalDownloads: downloads._sum.downloadCount ?? 0,
    categoryCount,
  };
}, ["catalog-stats"], CATALOG_CACHE);

export type AdminAppListQuery = { q: string; page: number };

export async function getAdminApps({ q, page }: AdminAppListQuery) {
  const search = q.trim();
  const where: Prisma.AppWhereInput = search
    ? {
        OR: [
          { name: containsFilter(search) },
          { slug: containsFilter(search) },
          { developer: containsFilter(search) },
          { packageName: containsFilter(search) },
        ],
      }
    : {};
  const total = await prisma.app.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  const apps = await prisma.app.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }],
    skip: (current - 1) * ADMIN_PAGE_SIZE,
    take: ADMIN_PAGE_SIZE,
    include: { category: { select: { name: true, slug: true } }, _count: { select: { versions: true } } },
  });
  return { apps, total, totalPages, page: current };
}

export function parseAdminQuery(params: Record<string, string | string[] | undefined>): { q: string; page: number } {
  return { q: paramString(params.q) ?? "", page: parsePage(params.page) };
}

export async function getAdminOverview() {
  const [published, drafts, downloads, categoryCount, featured, recent, waiting, topDownloads] = await Promise.all([
    prisma.app.count({ where: { isPublished: true } }),
    prisma.app.count({ where: { isPublished: false } }),
    prisma.app.aggregate({ _sum: { downloadCount: true } }),
    prisma.category.count(),
    prisma.app.count({ where: { isTopFeatured: true } }),
    prisma.app.findMany({
      orderBy: [{ updatedAt: "desc" }],
      take: 8,
      select: { id: true, name: true, slug: true, iconUrl: true, version: true, isPublished: true, isTopFeatured: true, updatedAt: true, category: { select: { name: true } } },
    }),
    prisma.app.findMany({
      where: { isPublished: false },
      orderBy: [{ updatedAt: "desc" }],
      take: 5,
      select: { id: true, name: true, slug: true, iconUrl: true, version: true, updatedAt: true, category: { select: { name: true } } },
    }),
    prisma.app.findMany({
      where: { isPublished: true },
      orderBy: { downloadCount: "desc" },
      take: 5,
      select: { id: true, name: true, slug: true, iconUrl: true, downloadCount: true },
    }),
  ]);
  return {
    published,
    drafts,
    totalDownloads: downloads._sum.downloadCount ?? 0,
    categoryCount,
    featured,
    recent,
    waiting,
    topDownloads,
  };
}

export type AdminAppDetail = NonNullable<Awaited<ReturnType<typeof getAdminApp>>>;

export async function getAdminApp(id: string) {
  return prisma.app.findUnique({
    where: { id },
    include: { versions: { orderBy: [{ releasedAt: "desc" }] }, category: { select: categorySelect } },
  });
}

export function toAppFormInitial(app: AdminAppDetail): AppFormInitial {
  const { about, install } = splitDescription(app.description);
  return {
    id: app.id,
    name: app.name,
    slug: app.slug,
    seoTitle: app.seoTitle,
    metaDescription: app.metaDescription,
    developer: app.developer,
    packageName: app.packageName ?? "",
    androidRequirement: app.androidRequirement,
    modLabel: app.modLabel,
    rating: app.rating,
    ratingCount: app.ratingCount,
    iconUrl: app.iconUrl,
    screenshots: parseJsonArray(app.screenshotsJson),
    modFeatures: parseJsonArray(app.modFeaturesJson),
    aboutDescription: about,
    installGuide: install,
    changelog: app.changelog ?? "",
    categoryId: app.categoryId,
    isEditorsChoice: app.isEditorsChoice,
    isTopFeatured: app.isTopFeatured,
    isPublished: app.isPublished,
    versions: app.versions.map((version) => ({
      key: version.id,
      id: version.id,
      versionLabel: version.versionLabel,
      fileSize: version.fileSize,
      architecture: version.architecture ?? "",
      modInfo: version.modInfo,
      externalDownloadUrl: version.externalDownloadUrl,
      mirrorDownloadUrl: version.mirrorDownloadUrl ?? "",
      isLatest: version.isLatest,
    })),
  };
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const rows = await getCategoriesWithCounts();
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    iconName: row.iconName,
    appCount: row._count.apps,
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getCategoriesWithCounts() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { apps: true } } },
  });
}

export async function getSitemapData() {
  const [apps, categories] = await Promise.all([
    prisma.app.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
  ]);
  return { apps, categories };
}

export async function getStaticAppParams(): Promise<Array<{ slug: string }>> {
  try {
    const apps = await prisma.app.findMany({ where: { isPublished: true }, select: { slug: true } });
    return apps.map((app) => ({ slug: app.slug }));
  } catch (error) {
    console.error("getStaticAppParams could not query the database:", error);
    return [];
  }
}

export async function getStaticCategoryParams(): Promise<Array<{ slug: string }>> {
  try {
    const categories = await prisma.category.findMany({ select: { slug: true } });
    return categories.map((category) => ({ slug: category.slug }));
  } catch (error) {
    console.error("getStaticCategoryParams could not query the database:", error);
    return [];
  }
}
