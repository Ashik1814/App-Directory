import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { pageMetadata } from "@/lib/metadata";
import { getSiteName } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Page not found",
  description: "The page you are looking for does not exist or was removed.",
  path: "/",
  index: false,
});

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-white/[45] bg-ink-950/60 backdrop-blur-xl">
        <div className="container-page flex h-14 items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg text-lg font-bold tracking-tight text-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent-400 to-accent-600 text-white">
              <Icon name="layers" size={18} />
            </span>
            {getSiteName()}
          </Link>
        </div>
      </header>
      <main className="container-page flex flex-1 items-center py-16 sm:py-24">
        <div className="mx-auto w-full max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-400">Error 404</p>
          <h1 className="mt-2 text-3xl font-extrabold text-ink-50 sm:text-4xl">This page could not be found</h1>
          <p className="mt-3 text-ink-300">
            The app may have been removed or renamed, or the address was typed incorrectly. Start from the full catalog
            or pick a category to find what you need.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/apps" className="btn-primary">
              Browse all apps
            </Link>
            <Link href="/categories" className="btn-secondary">
              All categories
            </Link>
            <Link href="/" className="btn-secondary">
              <Icon name="home" size={16} />
              Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
