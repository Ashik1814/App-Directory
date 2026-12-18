import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Icon } from "@/components/Icons";
import { getSession, isAuthConfigured } from "@/lib/auth";
import { getSiteName } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect("/admin");
  const configured = isAuthConfigured();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="flex items-center gap-2 text-lg font-bold text-ink-50">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500 text-white">
          <Icon name="layers" size={18} />
        </span>
        {getSiteName()}
      </Link>

      <div className="card mt-6 w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-xl font-extrabold tracking-tight text-ink-50">Admin sign in</h1>
        <p className="mt-1 text-sm leading-relaxed text-ink-400">
          Use the owner or editor account configured on this server. The session lasts 12 hours and is stored in a signed, http-only
          cookie.
        </p>

        {!configured && (
          <div className="alert alert-info mt-4" role="status">
            <p className="flex gap-2">
              <Icon name="info" size={18} className="mt-0.5 shrink-0" />
              <span>
                Admin login is not configured on this server yet. Add ADMIN_EMAIL and ADMIN_PASSWORD to the environment file, restart the
                server, and this form becomes active.
              </span>
            </p>
          </div>
        )}

        <div className="mt-6">{configured ? <LoginForm /> : null}</div>
      </div>

      <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-sm text-ink-400 transition hover:text-accent-300">
        <Icon name="arrow-left" size={16} />
        Back to the public site
      </Link>
    </main>
  );
}
