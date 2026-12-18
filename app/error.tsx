"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/Icons";
import { getSiteName } from "@/lib/seo";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page py-20 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-700">
        <Icon name="alert" size={24} />
      </span>
      <h1 className="mt-4 text-2xl font-bold text-ink-50 sm:text-3xl">Something went wrong</h1>
      <p className="mx-auto mt-3 max-w-md text-sm text-ink-300">
        The page could not be loaded. This is usually temporary - try again, or return to the home page of{" "}
        {getSiteName()}.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          <Icon name="refresh" size={16} />
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Back to home
        </Link>
      </div>
    </div>
  );
}
