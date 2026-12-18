import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { Icon } from "@/components/Icons";
import { logoutAction } from "@/lib/actions/auth-actions";
import { getSession, hasPermission } from "@/lib/auth";
import { getSiteName } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const roleLabel = session.role === "admin" ? "Admin" : "Editor";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="relative z-20 border-b border-white/[45] bg-ink-950/70 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <Link href="/admin" className="flex shrink-0 items-center gap-2 font-bold text-ink-50">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500 text-white">
                <Icon name="layers" size={18} />
              </span>
              <span className="hidden truncate sm:inline">{getSiteName()}</span>
              <span className="rounded-md border border-white/[55] bg-white/[45] px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-ink-200 backdrop-blur-lg">
                Admin
              </span>
            </Link>
            <AdminNav categories={hasPermission(session.role, "categories:manage")} />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="btn-secondary hidden px-3 py-1.5 text-xs sm:inline-flex"
              title="Open the public site in this tab"
            >
              <Icon name="external" size={16} />
              View site
            </Link>
            <span className="hidden text-xs font-medium text-ink-400 md:inline" title={session.email}>
              {roleLabel}
            </span>
            <form action={logoutAction}>
              <button type="submit" className="btn-secondary px-3 py-1.5 text-xs" title="End this admin session">
                <Icon name="log-out" size={16} />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="container-page py-6 sm:py-8">{children}</div>
      </main>

      <footer className="border-t border-white/[45] py-4 text-center text-xs text-ink-500">
        {getSiteName()} admin panel - signed in as {roleLabel.toLowerCase()}
      </footer>
    </div>
  );
}
