export type SortKey = "newest" | "downloads" | "rating" | "updated";
export type ViewMode = "grid" | "list";

export type CategoryOption = {
  id: string;
  name: string;
  slug: string;
  iconName: string | null;
};

export type FeaturedApp = {
  slug: string;
  name: string;
  iconUrl: string;
  modLabel: string;
  version: string;
  categoryName: string;
};

export type SearchSuggestion = {
  slug: string;
  name: string;
  iconUrl: string;
  modLabel: string;
  version: string;
  categoryName: string;
};

export type VersionDraft = {
  key: string;
  id: string | null;
  versionLabel: string;
  fileSize: string;
  architecture: string;
  modInfo: string;
  externalDownloadUrl: string;
  mirrorDownloadUrl: string;
  isLatest: boolean;
};

export type AppFormInitial = {
  id: string;
  name: string;
  slug: string;
  seoTitle: string;
  metaDescription: string;
  developer: string;
  packageName: string;
  androidRequirement: string;
  modLabel: string;
  rating: number;
  ratingCount: number;
  iconUrl: string;
  screenshots: string[];
  modFeatures: string[];
  aboutDescription: string;
  installGuide: string;
  changelog: string;
  categoryId: string;
  isEditorsChoice: boolean;
  isTopFeatured: boolean;
  isPublished: boolean;
  versions: VersionDraft[];
};

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  iconName: string | null;
  appCount: number;
  updatedAt: string;
};

export type ActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

export const EMPTY_ACTION_STATE: ActionState = { ok: false, message: "" };

export type PageSearchParams = Promise<Record<string, string | string[] | undefined>>;
export type PageParams<T extends string = string> = Promise<Record<T, string>>;

export const ARCHITECTURES = ["Universal", "arm64-v8a", "armeabi-v7a", "arm64-v8a + armeabi-v7a", "x86_64"] as const;
