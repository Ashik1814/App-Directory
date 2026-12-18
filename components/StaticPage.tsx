import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";

type StaticPageProps = {
  title: string;
  intro: string;
  toc: Array<{ id: string; label: string }>;
  children: ReactNode;
};

export function StaticPage({ title, intro, toc, children }: StaticPageProps) {
  return (
    <div className="container-page space-y-6 py-6 sm:py-8">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: title }]} />
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-50 sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-300">{intro}</p>
      </header>
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="lg:sticky lg:top-20 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">On this page</p>
          <ol className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-0 lg:px-0">
            {toc.map((entry) => (
              <li key={entry.id} className="shrink-0">
                <a
                  href={`#${entry.id}`}
                  className="inline-block rounded-lg px-3 py-1.5 text-sm text-ink-300 hover:bg-white/40 hover:text-ink-50 lg:block lg:px-3 lg:py-1.5"
                >
                  {entry.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="min-w-0 max-w-3xl space-y-10">{children}</div>
      </div>
    </div>
  );
}

type SectionProps = { id: string; title: string; children: ReactNode };

export function Section({ id, title, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <h2 id={`${id}-title`} className="text-xl font-bold text-ink-50">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-200">{children}</div>
    </section>
  );
}
