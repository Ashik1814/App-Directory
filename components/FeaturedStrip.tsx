"use client";
import Link from "next/link";
import { useRef } from "react";
import { Icon } from "./Icons";
import { ModBadge } from "./AppCard";
import type { FeaturedApp } from "@/lib/types";

export function FeaturedStrip({ apps, title }: { apps: FeaturedApp[]; title: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  if (apps.length === 0) return null;

  function scroll(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(220, track.clientWidth * 0.7), behavior: "smooth" });
  }

  return (
    <section aria-labelledby="featured-strip-title" className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h2 id="featured-strip-title" className="heading-lg">
            {title}
          </h2>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Scroll featured apps left"
            className="btn-icon h-8 w-8 rounded-full"
          >
            <Icon name="chevron-left" size={16} />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Scroll featured apps right"
            className="btn-icon h-8 w-8 rounded-full"
          >
            <Icon name="chevron-right" size={16} />
          </button>
        </div>
      </div>

      <div className="relative">
        <div ref={trackRef} className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-2 pr-2">
          {apps.map((app) => (
            <Link
              key={app.slug}
              href={`/apps/${app.slug}`}
              className="card flex w-44 shrink-0 snap-start items-center gap-3 p-3 transition hover:border-white/80 hover:shadow-card-hover sm:w-52"
            >
              <img src={app.iconUrl} alt={`${app.name} icon`} width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-[26%] shadow-icon" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink-50">{app.name}</span>
                <span className="mt-0.5 block truncate text-xs text-ink-200">{app.categoryName}</span>
                <ModBadge label={app.modLabel} className="mt-1.5" />
              </span>
            </Link>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white/80 to-transparent" aria-hidden="true" />
      </div>
    </section>
  );
}
