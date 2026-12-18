import Link from "next/link";
import { Icon } from "./Icons";
import { JsonLd } from "./JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import type { Crumb } from "@/lib/seo";

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-xs text-ink-400">
        <ol className="flex flex-wrap items-center gap-1">
          {items.map((item, index) => {
            const last = index === items.length - 1;
            return (
              <li key={`${item.name}-${index}`} className="flex min-w-0 items-center gap-1">
                {index > 0 && (
                  <span aria-hidden="true" className="text-ink-400">
                    ›
                  </span>
                )}
                {item.path && !last ? (
                  <Link href={item.path} className="truncate hover:text-ink-50">
                    {item.name}
                  </Link>
                ) : (
                  <span aria-current={last ? "page" : undefined} className="truncate text-ink-200">
                    {item.name}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(items)} />
    </>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm text-ink-300 hover:text-ink-50">
      <Icon name="arrow-left" size={16} />
      {label}
    </Link>
  );
}
