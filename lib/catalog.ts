import type { SortKey, ViewMode } from "./types";

export const PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 25;
export const CATALOG_CACHE_TAG = "catalog";

export const SORT_OPTIONS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: "newest", label: "Newest" },
  { value: "downloads", label: "Most Downloaded" },
  { value: "rating", label: "Highest Rated" },
  { value: "updated", label: "Recently Updated" },
];

export function parseSort(value: unknown): SortKey {
  return SORT_OPTIONS.some((option) => option.value === value) ? (value as SortKey) : "newest";
}

export function parseView(value: unknown): ViewMode {
  return value === "list" ? "list" : "grid";
}

export function parsePage(value: unknown): number {
  const raw = Array.isArray(value) ? (value[0] ?? "") : String(value ?? "");
  const page = Number.parseInt(raw, 10);
  return Number.isFinite(page) && page > 0 ? Math.min(page, 100_000) : 1;
}

export function paramString(value: unknown): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && raw.trim() ? raw.trim() : null;
}

export function isSqlite(): boolean {
  return /^file:/i.test(process.env.DATABASE_URL ?? "");
}

// SQLite rejects mode: "insensitive"; its LIKE is already case-insensitive for ASCII.
export function containsFilter(value: string): { contains: string; mode?: "insensitive" } {
  return isSqlite() ? { contains: value } : { contains: value, mode: "insensitive" };
}
