"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/lib/actions/auth-actions";
import { Icon } from "@/components/Icons";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: "chart" | "layers" | "tag"; exact: boolean };

export function AdminNav({ categories }: { categories: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const items: NavItem[] = [
    { href: "/admin", label: "Dashboard", icon: "chart", exact: true },
    { href: "/admin/apps", label: "Apps", icon: "layers", exact: false },
    ...(categories ? [{ href: "/admin/categories", label: "Categories" as const, icon: "tag" as const, exact: false }] : []),
  ];
  const active = (item: NavItem) => (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));

  const links = items.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={active(item) ? "page" : undefined}
      onClick={() => setOpen(false)}
      className={cn(
        "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition",
        active(item) ? "bg-accent-500/90 text-white shadow-glow" : "text-ink-200 hover:bg-white/40 hover:text-ink-50",
      )}
    >
      <Icon name={item.icon} size={18} />
      {item.label}
    </Link>
  ));

  return (
    <nav aria-label="Admin" className="flex items-center gap-2">
      <div className="hidden items-center gap-1 sm:flex">{links}</div>
      <button
        type="button"
        className="btn-icon sm:hidden"
        aria-expanded={open}
        aria-label={open ? "Close admin menu" : "Open admin menu"}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name={open ? "x" : "grid"} size={18} />
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-30 border-b border-white/[50] bg-ink-950/90 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl sm:hidden">
          <div className="flex flex-col gap-1">{links}</div>
        </div>
      )}
    </nav>
  );
}
