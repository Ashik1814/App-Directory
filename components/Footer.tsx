import Link from "next/link";
import { CategoryIcon } from "./Icons";
import { getSafeCategories } from "@/lib/queries";
import { getContactEmail, getSiteName } from "@/lib/seo";

const COMPANY_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/dmca", label: "DMCA" },
];

export async function Footer() {
  const siteName = getSiteName();
  const contactEmail = getContactEmail();
  const categories = await getSafeCategories();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-white/[45] bg-ink-950/60 backdrop-blur-xl">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-2 text-lg font-bold tracking-tight text-ink-50">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-accent-400 to-accent-600 text-white">
              <CategoryIcon name="layers" size={16} />
            </span>
            {siteName}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-400">
            A curated directory of Android apps, games and utilities with direct external download links, version
            history and honest specs for every listing.
          </p>
          <a href={`mailto:${contactEmail}`} className="mt-3 inline-block text-sm font-medium text-accent-400 hover:text-accent-300">
            {contactEmail}
          </a>
        </div>

        <nav aria-label="Catalog">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-300">Catalog</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/apps" className="text-ink-300 hover:text-ink-50">All apps</Link></li>
            <li><Link href="/games" className="text-ink-300 hover:text-ink-50">Games</Link></li>
            <li><Link href="/categories" className="text-ink-300 hover:text-ink-50">All categories</Link></li>
            {categories.slice(0, 6).map((category) => (
              <li key={category.id}>
                <Link href={`/category/${category.slug}`} className="text-ink-300 hover:text-ink-50">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-300">Company</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {COMPANY_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-ink-300 hover:text-ink-50">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-300">Categories</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/category/${category.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[55] bg-white/[45] px-3 py-1 text-xs text-ink-200 backdrop-blur-lg transition hover:border-white/80 hover:text-ink-50"
                >
                  <CategoryIcon name={category.iconName} size={14} />
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[45]">
        <div className="container-page flex flex-col gap-2 py-4 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {siteName}. All app names and logos are trademarks of their respective owners.</p>
          <p>Files are hosted by third-party services; external links open in a new tab.</p>
        </div>
      </div>
    </footer>
  );
}
