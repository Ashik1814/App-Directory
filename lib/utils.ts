import type { SortKey, ViewMode } from "./types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function trimZero(value: string): string {
  return value.endsWith(".0") ? value.slice(0, -2) : value;
}

export function formatCount(count: number): string {
  if (count >= 999_950) return `${trimZero((count / 1_000_000).toFixed(1))}M`;
  if (count >= 1_000) return `${trimZero((count / 1_000).toFixed(1))}K`;
  return String(count);
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: Date | string): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return Number.isNaN(value.getTime()) ? "" : dateFormatter.format(value);
}

export function extractVersionToken(label: string): string | null {
  const match = /\d+(?:\.\d+){1,3}/.exec(label);
  return match ? `v${match[0]}` : null;
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "external host";
  }
}

export const INSTALL_GUIDE_MARKER = "<!--install-guide-->";

export function splitDescription(description: string): { about: string; install: string } {
  const [about = "", install = ""] = description.split(INSTALL_GUIDE_MARKER);
  return { about: about.trim(), install: install.trim() };
}

export function joinDescription(about: string, install: string): string {
  return `${about.trim()}\n\n${INSTALL_GUIDE_MARKER}\n${install.trim()}`;
}

export function parseInstallGuide(install: string): { steps: string[]; notes: string[] } {
  const steps: string[] = [];
  const notes: string[] = [];
  for (const raw of install.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const numbered = /^(\d+)[.)]\s+(.*)$/.exec(line);
    if (numbered) {
      steps.push(numbered[2]);
    } else if (/^[-*]\s+/.test(line)) {
      steps.push(line.replace(/^[-*]\s+/, ""));
    } else {
      notes.push(line.replace(/^#+\s*/, ""));
    }
  }
  return { steps, notes };
}

export function buildCatalogUrl(
  base: string,
  params: { sort?: SortKey; view?: ViewMode; category?: string | null; page?: number },
): string {
  const query = new URLSearchParams();
  if (params.sort && params.sort !== "newest") query.set("sort", params.sort);
  if (params.view && params.view !== "grid") query.set("view", params.view);
  if (params.category) query.set("category", params.category);
  if (params.page && params.page > 1) query.set("page", String(params.page));
  const serialized = query.toString();
  return serialized ? `${base}?${serialized}` : base;
}
