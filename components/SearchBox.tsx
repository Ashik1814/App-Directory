"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icons";
import type { SearchSuggestion } from "@/lib/types";

type SearchBoxProps = {
  autoFocus?: boolean;
  initialQuery?: string;
  onClose?: () => void;
};

export function SearchBox({ autoFocus = false, initialQuery = "", onClose }: SearchBoxProps) {
  const router = useRouter();
  const inputId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const typedRef = useRef(false);
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}&limit=6`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Search request failed with ${response.status}`);
        const data = (await response.json()) as SearchSuggestion[];
        setResults(data);
        if (typedRef.current) setOpen(true);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setResults([]);
        setOpen(false);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function goToSearch() {
    const term = query.trim();
    if (!term) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(term)}`);
    onClose?.();
  }

  const term = query.trim();

  return (
    <div ref={wrapRef} className="relative">
      <form role="search" onSubmit={(event) => { event.preventDefault(); goToSearch(); }} className="relative">
        <label htmlFor={inputId} className="sr-only">
          Search apps
        </label>
        <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
        <input
          id={inputId}
          type="search"
          autoFocus={autoFocus}
          value={query}
          onChange={(event) => {
            typedRef.current = true;
            setQuery(event.target.value);
          }}
          onFocus={() => {
            if (results.length) setOpen(true);
          }}
          autoComplete="off"
          placeholder="Search apps, games, tools…"
          className="w-full rounded-xl border border-white/70 bg-white/20 py-2 pl-10 pr-9 text-sm text-ink-50 backdrop-blur-xl placeholder:text-ink-300 focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-500" aria-hidden="true">
            …
          </span>
        )}
      </form>

      {open && results.length > 0 && (
        <ul
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 z-50 mt-2 animate-fade-in overflow-hidden rounded-xl border border-white/70 bg-white/60 py-1 shadow-xl shadow-teal-900/10 backdrop-blur-2xl"
        >
          {results.map((suggestion) => (
            <li key={suggestion.slug} role="option" aria-selected={false}>
              <Link
                href={`/apps/${suggestion.slug}`}
                onClick={() => {
                  setOpen(false);
                  onClose?.();
                }}
                className="flex items-center gap-3 px-3 py-2 hover:bg-white/40"
              >
                <img src={suggestion.iconUrl} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 shrink-0 rounded-lg" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink-50">{suggestion.name}</span>
                  <span className="block truncate text-xs text-ink-400">
                    {suggestion.version} · {suggestion.modLabel} · {suggestion.categoryName}
                  </span>
                </span>
              </Link>
            </li>
          ))}
          <li role="option" aria-selected={false}>
            <Link
              href={`/search?q=${encodeURIComponent(term)}`}
              onClick={() => {
                setOpen(false);
                onClose?.();
              }}
              className="flex items-center gap-2 border-t border-white/60 px-3 py-2 text-sm font-medium text-accent-500 hover:bg-white/60"
            >
              <Icon name="search" size={16} />
              See all results for “{term}”
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}
