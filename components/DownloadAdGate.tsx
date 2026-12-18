"use client";

import { useEffect } from "react";
import { AdsterraIframeAd } from "./ads/AdsterraIframeAd";
import { Icon } from "./Icons";

type DownloadAdGateProps = {
  onContinue: () => void;
  onCancel: () => void;
};

export function DownloadAdGate({ onContinue, onCancel }: DownloadAdGateProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Advertisement before download"
        className="w-full max-w-sm rounded-2xl border border-white/70 bg-ink-900 p-6 text-center shadow-card"
      >
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink-500">Sponsored</p>
        <div className="mt-3 flex min-h-[50px] items-center justify-center">
          <AdsterraIframeAd />
        </div>
        <p className="mt-4 text-sm text-ink-200">Your download is ready.</p>
        <button
          type="button"
          onClick={onContinue}
          autoFocus
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-accent-400 to-accent-600 px-4 py-3 text-sm font-semibold text-white shadow-glow transition hover:from-accent-300 hover:to-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
        >
          <Icon name="download" size={18} />
          Continue to download
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="mt-2 w-full rounded-xl px-4 py-2 text-xs text-ink-400 transition hover:text-ink-200"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
