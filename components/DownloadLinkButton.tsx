"use client";
import { useState } from "react";
import { incrementDownloadAction } from "@/lib/actions/download-actions";
import { Icon } from "./Icons";
import { cn } from "@/lib/utils";

type DownloadLinkButtonProps = {
  appId: string;
  versionId: string;
  href: string;
  label: string;
  hint?: string;
  secondary?: boolean;
  className?: string;
};

export function DownloadLinkButton({
  appId,
  versionId,
  href,
  label,
  hint,
  secondary = false,
  className,
}: DownloadLinkButtonProps) {
  const [counted, setCounted] = useState(false);

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow noopener noreferrer"
      onClick={() => {
        if (counted) return;
        setCounted(true);
        void incrementDownloadAction(appId, versionId);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 sm:py-3.5 sm:text-base",
        secondary
          ? "border border-white/70 bg-white/20 text-ink-50 backdrop-blur-xl hover:border-white hover:bg-white/40"
          : "bg-gradient-to-b from-accent-400 to-accent-600 text-white shadow-glow hover:from-accent-300 hover:to-accent-500",
        className,
      )}
    >
      <Icon name="download" size={20} />
      <span>
        {label}
        {hint && <span className={cn("font-normal", secondary ? "text-ink-400" : "text-white/75")}> · {hint}</span>}
      </span>
      <Icon name="external" size={16} className={secondary ? "text-ink-500" : "text-white/70"} />
    </a>
  );
}
