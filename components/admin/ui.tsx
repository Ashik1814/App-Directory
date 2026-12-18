import type { ReactNode } from "react";
import { Icon } from "@/components/Icons";
import { cn } from "@/lib/utils";

export function AdminPageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-50">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-400">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

type FlashProps = { saved?: string | null; deleted?: string | null; error?: string | null };

export function FlashBanner({ saved, deleted, error }: FlashProps) {
  if (error) {
    return (
      <div className="alert alert-error" role="alert">
        <p className="flex gap-2">
          <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      </div>
    );
  }
  if (saved) {
    return (
      <div className="alert alert-success" role="status">
        <p className="flex gap-2">
          <Icon name="check" size={18} className="mt-0.5 shrink-0" />
          <span>
            {saved === "1" ? "Saved. The listing and the public pages are up to date." : `${saved} was saved. The public pages are up to date.`}
          </span>
        </p>
      </div>
    );
  }
  if (deleted) {
    return (
      <div className="alert alert-info" role="status">
        <p className="flex gap-2">
          <Icon name="info" size={18} className="mt-0.5 shrink-0" />
          <span>Deleted. The public pages and the sitemap are up to date.</span>
        </p>
      </div>
    );
  }
  return null;
}

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums text-ink-50">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function StatusBadge({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
        published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-700"
      }`}
    >
      {published ? "Published" : "Draft"}
    </span>
  );
}

export function Panel({
  title,
  description,
  actions,
  className,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("card overflow-hidden", className)}>
      <div className="flex flex-col gap-2 border-b border-ink-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-ink-50">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-ink-400">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
