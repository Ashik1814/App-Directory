import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";
import { pageMetadata } from "@/lib/metadata";
import { getContactEmail, getSiteName } from "@/lib/seo";

export const revalidate = 3600;

const LAST_UPDATED = "December 17, 2026";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service - Use of the Directory and Download Links",
  description:
    "The terms for using this Android app directory: what the site provides, that files are hosted by third parties, rules for use, intellectual property, disclaimers and limits of liability.",
  path: "/terms",
});

const TOC = [
  { id: "acceptance", label: "Acceptance" },
  { id: "service", label: "What the service is" },
  { id: "downloads", label: "Downloads and third-party hosts" },
  { id: "mods", label: "Modified and unlocked builds" },
  { id: "use", label: "Rules of use" },
  { id: "ip", label: "Intellectual property" },
  { id: "disclaimer", label: "Disclaimers and liability" },
  { id: "changes", label: "Changes and contact" },
];

export default function TermsPage() {
  const siteName = getSiteName();
  const email = getContactEmail();

  return (
    <StaticPage
      title="Terms of Service"
      intro={`These terms govern your use of ${siteName}. By opening the site you agree to them; if you do not, please do not use it. Last updated on ${LAST_UPDATED}.`}
      toc={TOC}
    >
      <Section id="acceptance" title="Acceptance">
        <p>
          These terms form the agreement between you and the operator of {siteName} for the use of this website. They
          apply to the public catalog, the search, the app pages, the download pages and the legal pages. The admin area
          is restricted to authorised staff and is covered by separate internal rules.
        </p>
        <p>
          If a clause of these terms is held unenforceable, the remaining clauses stay in force. Nothing in these terms
          limits rights that you have under the consumer laws of your country.
        </p>
      </Section>

      <Section id="service" title="What the service is">
        <p>
          {siteName} is an information service. It catalogues Android applications and games and describes each one with
          facts and editorial notes, and it links to files that are stored elsewhere. The service is provided free of
          charge. We can change the catalog, suspend a listing or discontinue the site at any time without notice.
        </p>
      </Section>

      <Section id="downloads" title="Downloads and third-party hosts">
        <p>
          We do not store, transmit or distribute the application files ourselves. Every download link points to an
          external hosting provider that is responsible for the file it serves. We review links when they are added and
          when readers report problems, but we do not scan every file on every host in real time.
        </p>
        <p>
          It is your responsibility to check downloaded files before installing them. Install only files you trust, scan
          them with a reputable antivirus tool, and enable the installation of apps from unknown sources only for as long
          as you need it. We are not liable for damage to your device or data caused by a file downloaded from a
          third-party host.
        </p>
      </Section>

      <Section id="mods" title="Modified and unlocked builds">
        <p>
          Some listings describe modified, patched or unlocked builds that are produced by third parties. These are not
          official releases, may not receive updates from the original developer, and may break the terms of service of
          the original app or the laws of your country. We provide information about such builds for reference and do not
          encourage circumventing licences or subscriptions.
        </p>
        <p>
          Where an app offers a paid version, support its developers by buying it if you can. The decision to download a
          modified build, and any consequence of it, is yours alone.
        </p>
      </Section>

      <Section id="use" title="Rules of use">
        <ul className="list-disc space-y-2 pl-5 marker:text-accent-400">
          <li>Do not scrape the catalog in bulk, overload the search or attempt to bypass access controls.</li>
          <li>Do not submit malicious links when suggesting an app or a correction.</li>
          <li>Do not try to access the admin area without authorisation.</li>
          <li>Do not present content from this site as your own; link to the page instead of copying it.</li>
        </ul>
        <p>
          We can block access to anyone who breaks these rules or who otherwise puts the site or its readers at risk.
        </p>
      </Section>

      <Section id="ip" title="Intellectual property">
        <p>
          The design, text and code of this site belong to its operator and may not be reused without permission. App
          names, icons, logos, package names and screenshots belong to their respective developers or owners and are used
          only to identify the software. A rights holder who wants a listing corrected or removed can use the process on
          the{" "}
          <Link href="/dmca" className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            DMCA page
          </Link>
          .
        </p>
      </Section>

      <Section id="disclaimer" title="Disclaimers and liability">
        <p>
          The service is provided <em>as is</em> and <em>as available</em>, without warranties of any kind, express or
          implied, including accuracy, non-infringement, fitness for a particular purpose and availability. To the
          extent allowed by law, the operator of {siteName} is not liable for any indirect, incidental or consequential
          loss arising from the use of the site or of files downloaded through links on it. Where the law does not allow
          an exclusion of liability, our liability is limited to the minimum amount that the law requires.
        </p>
      </Section>

      <Section id="changes" title="Changes and contact">
        <p>
          We can update these terms at any time by publishing a new version on this page with a new date. Continuing to
          use the site after a change means you accept the updated terms. Questions about these terms can be sent to{" "}
          <a href={`mailto:${email}`} className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            {email}
          </a>
          .
        </p>
      </Section>
    </StaticPage>
  );
}
