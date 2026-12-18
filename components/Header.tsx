"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { SearchBox } from "./SearchBox";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/apps", label: "Apps" },
  { href: "/games", label: "Games" },
  { href: "/categories", label: "Categories" },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({ siteName }: { siteName: string }) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);

  const navLinks = (
    <>
      {NAV_LINKS.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition",
              active
                ? "border border-white/80 bg-white/40 text-ink-50 shadow-card"
                : "border border-transparent text-ink-200 hover:bg-white/30 hover:text-ink-50",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/25 backdrop-blur-2xl">
      <div className="container-page flex h-14 items-center gap-2 sm:gap-4">
        <Link
          href="/"
          aria-label={`${siteName} home`}
          className="flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-accent-300 to-accent-600 shadow-glow text-white">
            <Icon name="layers" size={17} />
          </span>
          <span className="hidden text-lg font-bold tracking-tight sm:block">{siteName}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks}
        </nav>

        <div className="ml-auto hidden w-full max-w-md sm:block md:max-w-sm lg:max-w-md">
          <SearchBox />
        </div>

        <button
          type="button"
          onClick={() => setSearchOpen((value) => !value)}
          aria-expanded={searchOpen}
          aria-label={searchOpen ? "Close search" : "Open search"}
          className="ml-auto rounded-lg p-2 text-ink-200 hover:bg-white/30 hover:text-ink-50 sm:hidden"
        >
          <Icon name={searchOpen ? "x" : "search"} />
        </button>
      </div>

      <div className="border-t border-white/60 md:hidden">
        <nav aria-label="Primary" className="no-scrollbar container-page flex gap-1 overflow-x-auto py-2">
          {navLinks}
        </nav>
      </div>

      {searchOpen && (
        <div className="border-t border-white/60 bg-white/25 px-4 py-3 backdrop-blur-2xl sm:hidden">
          <SearchBox autoFocus onClose={() => setSearchOpen(false)} />
        </div>
      )}
    </header>
  );
}
