"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { cn } from "@/lib/utils";

type ScreenshotGalleryProps = {
  screenshots: string[];
  alt: string;
};

export function ScreenshotGallery({ screenshots, alt }: ScreenshotGalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const scrollTo = useCallback((target: number) => {
    const track = trackRef.current;
    const child = track?.children[0] as HTMLElement | undefined;
    if (!track) return;
    const step = child ? child.clientWidth + 12 : track.clientWidth * 0.8;
    track.scrollTo({ left: target * step, behavior: "smooth" });
  }, []);

  const step = useCallback(
    (direction: -1 | 1) => {
      const track = trackRef.current;
      if (!track) return;
      const child = track.children[0] as HTMLElement | undefined;
      const width = child ? child.clientWidth + 12 : track.clientWidth * 0.8;
      track.scrollBy({ left: direction * width, behavior: "smooth" });
    },
    [],
  );

  const onScroll = () => {
    const track = trackRef.current;
    const child = track?.children[0] as HTMLElement | undefined;
    if (!track || !child || child.clientWidth === 0) return;
    setIndex(Math.min(screenshots.length - 1, Math.max(0, Math.round(track.scrollLeft / (child.clientWidth + 12)))));
  };

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
      if (event.key === "ArrowRight") setLightbox((value) => (value === null ? value : (value + 1) % screenshots.length));
      if (event.key === "ArrowLeft") {
        setLightbox((value) => (value === null ? value : (value - 1 + screenshots.length) % screenshots.length));
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightbox, screenshots.length]);

  if (screenshots.length === 0) return null;

  return (
    <div>
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
        >
          {screenshots.map((src, position) => (
            <button
              key={`${src}-${position}`}
              type="button"
              onClick={() => setLightbox(position)}
              aria-label={`Open screenshot ${position + 1} of ${screenshots.length}`}
              className="w-[calc(100%-3rem)] shrink-0 snap-start rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 sm:w-48 lg:w-52"
            >
              <img
                src={src}
                alt={`${alt} screenshot ${position + 1}`}
                width={270}
                height={480}
                loading="lazy"
                className="aspect-[9/16] w-full rounded-xl border border-ink-800 object-cover"
              />
            </button>
          ))}
        </div>
        {screenshots.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous screenshot"
              className="absolute -left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/[55] bg-ink-950/70 text-ink-50 shadow-lg backdrop-blur-lg hover:text-ink-50 sm:flex"
            >
              <Icon name="chevron-left" size={18} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next screenshot"
              className="absolute -right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/[55] bg-ink-950/70 text-ink-50 shadow-lg backdrop-blur-lg hover:text-ink-50 sm:flex"
            >
              <Icon name="chevron-right" size={18} />
            </button>
          </>
        )}
      </div>

      {screenshots.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5" role="tablist" aria-label="Screenshot position">
          {screenshots.map((_, position) => (
            <button
              key={position}
              type="button"
              role="tab"
              aria-selected={position === index}
              aria-label={`Go to screenshot ${position + 1}`}
              onClick={() => scrollTo(position)}
              className={cn("h-1.5 rounded-full transition-all", position === index ? "w-6 bg-accent-400" : "w-1.5 bg-ink-600 hover:bg-ink-500")}
            />
          ))}
        </div>
      )}

      {lightbox !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} screenshot ${lightbox + 1}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightbox(null)}
        >
          <img
            src={screenshots[lightbox]}
            alt={`${alt} screenshot ${lightbox + 1}`}
            width={540}
            height={960}
            className="max-h-[85vh] w-auto rounded-xl border border-white/[55] object-contain shadow-2xl"
          />
          <button
            type="button"
            aria-label="Close screenshot"
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 rounded-full border border-white/[60] bg-white/[50] p-2 text-ink-50 backdrop-blur-lg hover:bg-white/[70]"
          >
            <Icon name="x" />
          </button>
          <button
            type="button"
            aria-label="Previous screenshot"
            onClick={(event) => {
              event.stopPropagation();
              setLightbox((value) => (value === null ? value : (value - 1 + screenshots.length) % screenshots.length));
            }}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/[60] bg-white/[50] p-2 text-ink-50 backdrop-blur-lg hover:bg-white/[70] sm:left-6"
          >
            <Icon name="chevron-left" />
          </button>
          <button
            type="button"
            aria-label="Next screenshot"
            onClick={(event) => {
              event.stopPropagation();
              setLightbox((value) => (value === null ? value : (value + 1) % screenshots.length));
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/[60] bg-white/[50] p-2 text-ink-50 backdrop-blur-lg hover:bg-white/[70] sm:right-6"
          >
            <Icon name="chevron-right" />
          </button>
        </div>
      )}
    </div>
  );
}
