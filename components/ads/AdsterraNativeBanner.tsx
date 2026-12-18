"use client";

import { useEffect, useRef } from "react";
import { useAdsEnabled } from "@/lib/ads";

const CONTAINER_ID = "container-f1e9de25219c748c91015ad023f87d1e";
const SCRIPT_SRC = "https://bauval.org/21/f1e9de25219c748c91015ad023f87d1e";

export function AdsterraNativeBanner({ className = "" }: { className?: string }) {
  const enabled = useAdsEnabled();
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!enabled || !host || host.dataset.adLoaded === "true") return;
    host.dataset.adLoaded = "true";

    const container = document.createElement("div");
    container.id = CONTAINER_ID;

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("fetchpriority", "high");
    script.setAttribute("data-cfasync", "false");
    script.src = SCRIPT_SRC;

    host.append(container, script);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className={className}>
      <p className="mb-2 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-ink-500">Sponsored</p>
      <div ref={hostRef} className="min-h-[250px] w-full" />
    </div>
  );
}
