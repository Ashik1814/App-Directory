import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";
import { getCatalogStats } from "@/lib/queries";
import { pageMetadata } from "@/lib/metadata";
import { getContactEmail, getSiteName } from "@/lib/seo";
import { formatCount } from "@/lib/utils";

export const revalidate = 600;

const LAST_UPDATED = "December 17, 2026";

export const metadata: Metadata = pageMetadata({
  title: "About Us - What This Android App Directory Is",
  description:
    "What this Android app and utility directory is, how listings are compiled, what the mod labels and editor badges mean, and why download links point to third-party hosting services.",
  path: "/about",
});

const TOC = [
  { id: "what-we-do", label: "What we do" },
  { id: "how-listings-work", label: "How listings work" },
  { id: "badges", label: "Badges and labels" },
  { id: "download-links", label: "Download links" },
  { id: "accuracy", label: "Accuracy and corrections" },
];

async function getStats() {
  try {
    return await getCatalogStats();
  } catch (error) {
    console.error("About page could not read catalog stats:", error);
    return null;
  }
}

export default async function AboutPage() {
  const siteName = getSiteName();
  const contactEmail = getContactEmail();
  const stats = await getStats();

  return (
    <StaticPage
      title={`About ${siteName}`}
      intro={`${siteName} is an independent directory of Android apps, games and utilities. Every listing shows the exact version, file size, Android requirement and mod information before you download anything.`}
      toc={TOC}
    >
      <Section id="what-we-do" title="What we do">
        <p>
          {siteName} catalogs Android applications in one searchable place. For each app we publish a landing page with
          the version number, package name, developer, file size, minimum Android version, a list of what the mod unlocks,
          screenshots, a step-by-step installation guide and the full release history. The download page of every listing
          lists each stored build with its size and architecture so you can pick the one that suits your device.
        </p>
        {stats && (
          <p>
            At the time of this update the directory lists {stats.appCount} published apps across {stats.categoryCount} categories,
            with {formatCount(stats.totalDownloads)} recorded downloads. The catalog can be sorted by newest, most downloaded,
            highest rated and recently updated, and filtered by category from every page.
          </p>
        )}
        <p>
          We are not the developer of the apps we list and we are not affiliated with Google, the original developers or
          the companies that own the app names and logos. App names, icons and package names are used to identify the
          software and remain the property of their respective owners.
        </p>
      </Section>

      <Section id="how-listings-work" title="How listings work">
        <p>
          A listing starts with a category, a name and the technical facts: version, file size, architecture and Android
          requirement. The editorial team then writes the description and the installation notes and attaches the
          external download links for each build. New builds are added as separate versions, so the history of an app stays
          available instead of being overwritten by the latest release.
        </p>
        <p>
          Ratings and download counts are aggregates that the editors keep in sync with what visitors report and with the
          numbers published by the sources of each build. They are a guide, not a scientific measurement. Listings can be
          drafts until they are complete; only published apps appear on the public catalog, the sitemap and the search.
        </p>
      </Section>

      <Section id="badges" title="Badges and labels">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent-400">
          <li>
            <strong className="text-ink-50">Mod label</strong> - short text such as &ldquo;Mod APK&rdquo; or
            &ldquo;Premium unlocked&rdquo; that says what is different in this build compared with the store version.
          </li>
          <li>
            <strong className="text-ink-50">Editor&apos;s pick</strong> - the editorial team tested the build and recommends it
            for the category it belongs to.
          </li>
          <li>
            <strong className="text-ink-50">Top featured</strong> - apps with the highest download counts and the most
            consistent link health, shown in the featured strip on the home page.
          </li>
        </ul>
      </Section>

      <Section id="download-links" title="Download links">
        <p>
          {siteName} does not host any APK files. Every download button leads to an external hosting service such as
          Google Drive, MediaFire, Mega or PixelDrain, where the maintainers of the build uploaded the file. Because the
          files live elsewhere, we cannot guarantee that a link works forever: hosts remove files, accounts get suspended
          and links expire. When that happens we replace or remove the link as soon as we know about it.
        </p>
        <p>
          Always scan a downloaded file with an antivirus app before you install it, and keep
          &ldquo;install from unknown sources&rdquo; switched off except while you install a file you trust.
        </p>
      </Section>

      <Section id="accuracy" title="Accuracy and corrections">
        <p>
          If a listing shows the wrong version, a broken link or a description that no longer matches the build, tell us
          and we will fix it. Send the app name, the version you tried and what went wrong to{" "}
          <a href={`mailto:${contactEmail}`} className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            {contactEmail}
          </a>
          . Rights holders who want a listing removed can use the process described on the{" "}
          <Link href="/dmca" className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            DMCA page
          </Link>
          .
        </p>
        <p className="text-sm text-ink-400">Last updated: {LAST_UPDATED}</p>
      </Section>
    </StaticPage>
  );
}
