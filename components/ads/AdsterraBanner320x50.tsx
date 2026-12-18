"use client";

import { useEffect, useState } from "react";
import { useAdsEnabled } from "@/lib/ads";
import { AdsterraIframeAd } from "./AdsterraIframeAd";

export function AdsterraBanner320x50() {
  const enabled = useAdsEnabled();
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    setMobile(window.matchMedia("(max-width: 767px)").matches);
  }, []);

  if (!enabled) return null;

  return (
    <div className="flex md:hidden justify-center my-4 min-h-[50px]">
      {mobile && <AdsterraIframeAd />}
    </div>
  );
}
