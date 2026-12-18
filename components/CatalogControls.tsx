"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { SORT_OPTIONS } from "@/lib/catalog";
import { buildCatalogUrl } from "@/lib/utils";
import type { CategoryOption, SortKey, ViewMode } from "@/lib/types";
import { Icon } from "./Icons";

const VISIBLE_PILLS = 6;

export type CategoryMode = "query" | "path" | "none";

type CatalogControlsProps = {
  categories: CategoryOption[];
  sort: SortKey;
  view: ViewMode;
  category: string | null;
  basePath: string;
  categoryMode?: CategoryMode;
};

export function CatalogControls({ categories, sort, view, category, basePath, categoryMode = "query" }: CatalogControlsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const hiddenIndex = categories.findIndex((item) => item.slug === category);
  let visible = categories.slice(0, VISIBLE_PILLS);
  let hidden = categories.slice(VISIBLE_PILLS);
  if (hiddenIndex >= VISIBLE_PILLS) {
    const active = categories[hiddenIndex];
    visible = [...visible.slice(0, VISIBLE_PILLS - 1), active];
    hidden = categories.filter((item) => item.slug !== active.slug && !visible.includes(item));
  }

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [moreOpen]);

  function listUrl(next: { sort?: SortKey; view?: ViewMode; page?: number }) {
    return buildCatalogUrl(basePath, {
      sort: next.sort ?? sort,
      view: next.view ?? view,
      category: categoryMode === "query" ? category : null,
      page: next.page ?? 1,
    });
  }

  function pillHref(slug: string | null) {
    if (categoryMode === "path") {
      return slug ? `/category/${slug}` : buildCatalogUrl("/apps", { sort, view, category: null, page: 1 });
    }
    return buildCatalogUrl(basePath, { sort, view, category: slug, page: 1 });
  }

  function go(url: string) {
    setMoreOpen(false);
    startTransition(() => {
      router.push(url, { scroll: false });
    });
  }

  const pillClass = (active: boolean) =>
    `shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap backdrop-blur-xl transition ${
      active
        ? "border-accent-600/50 bg-accent-500/25 text-accent-700"
        : "border-white/70 bg-white/20 text-ink-100 hover:border-white hover:bg-white/40 hover:text-ink-50"
    }`;

  return (
    <div className="space-y-3">
      {categoryMode !== "none" && (
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Link href={pillHref(null)} className={pillClass(category === null)} aria-current={category === null ? "true" : undefined}>
            All
          </Link>
          {visible.map((item) => (
            <Link key={item.id} href={pillHref(item.slug)} className={pillClass(item.slug === category)} aria-current={item.slug === category ? "true" : undefined}>
              {item.name}
            </Link>
          ))}
          {hidden.length > 0 && (
            <div ref={moreRef} className="relative shrink-0">
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((value) => !value)}
                className={pillClass(hiddenIndex >= VISIBLE_PILLS)}
              >
                +{hidden.length} more
                <Icon name="chevron-down" size={16} className={`ml-1 inline transition ${moreOpen ? "rotate-180" : ""}`} />
              </button>
              {moreOpen && (
                <ul className="absolute left-0 top-full z-30 mt-2 w-64 animate-fade-in rounded-xl border border-white/[55] bg-ink-950/85 p-1 shadow-2xl shadow-black/50 backdrop-blur-xl">
                  {hidden.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={pillHref(item.slug)}
                        onClick={() => setMoreOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm text-ink-200 hover:bg-white/40 hover:text-ink-50"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      <div className={`flex items-center justify-between gap-3 ${pending ? "opacity-60 transition-opacity" : "transition-opacity"}`}>
        <div className="flex items-center gap-1 rounded-xl border border-white/70 bg-white/20 p-1 backdrop-blur-xl" role="group" aria-label="Layout">
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            onClick={() => go(listUrl({ view: "grid" }))}
            className={`rounded-lg p-1.5 ${view === "grid" ? "bg-white/[65] text-ink-50 shadow-card" : "text-ink-300 hover:text-ink-50"}`}
          >
            <Icon name="grid" size={18} />
          </button>
          <button
            type="button"
            aria-label="List view"
            aria-pressed={view === "list"}
            onClick={() => go(listUrl({ view: "list" }))}
            className={`rounded-lg p-1.5 ${view === "list" ? "bg-white/[65] text-ink-50 shadow-card" : "text-ink-300 hover:text-ink-50"}`}
          >
            <Icon name="list" size={18} />
          </button>
        </div>

        <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="hidden text-xs font-medium text-ink-300 sm:block">
            Sort by
          </label>
          <div className="relative">
            <select
              id="catalog-sort"
              value={sort}
              onChange={(event) => go(listUrl({ sort: event.target.value as SortKey }))}
              className="appearance-none rounded-xl border border-white/70 bg-white/20 py-2 pl-3 pr-9 text-sm font-medium text-ink-50 shadow-card backdrop-blur-xl focus:border-accent-500 focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
