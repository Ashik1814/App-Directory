"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "disable_ads";

export function isAdsDisabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("notrack") === "1") {
      window.localStorage.setItem(STORAGE_KEY, "true");
    }
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function useAdsEnabled(): boolean {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const inAdmin = pathname?.startsWith("/admin") ?? false;
    setEnabled(!inAdmin && !isAdsDisabled());
  }, [pathname]);

  return enabled;
}
