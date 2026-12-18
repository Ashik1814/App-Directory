"use client";

import Script from "next/script";
import { useAdsEnabled } from "@/lib/ads";

export function AdsterraPopunder() {
  const enabled = useAdsEnabled();
  if (!enabled) return null;

  return (
    <Script
      id="adsterra-popunder"
      src="https://abscloud.org/1/8df5b190ed172725caab660431861f25"
      data-cfasync="false"
      strategy="lazyOnload"
    />
  );
}
