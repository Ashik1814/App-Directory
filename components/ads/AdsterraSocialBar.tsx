"use client";

import Script from "next/script";
import { useAdsEnabled } from "@/lib/ads";

export function AdsterraSocialBar() {
  const enabled = useAdsEnabled();
  if (!enabled) return null;

  return (
    <Script
      id="adsterra-social-bar"
      src="https://bauval.org/14/6fc852f20e21262c155779e2b06402fe"
      data-cfasync="false"
      strategy="lazyOnload"
    />
  );
}
