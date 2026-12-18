import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";
import { pageMetadata } from "@/lib/metadata";
import { getContactEmail, getSiteName } from "@/lib/seo";

export const revalidate = 3600;

const LAST_UPDATED = "December 17, 2026";

export const metadata: Metadata = pageMetadata({
  title: "DMCA Policy - Copyright Notices and Takedowns",
  description:
    "How to send a copyright or DMCA takedown notice for a listing on this Android app directory: what the notice must contain, how fast it is processed and how to send a counter-notification.",
  path: "/dmca",
});

const TOC = [
  { id: "policy", label: "Our policy" },
  { id: "notice", label: "Filing a notice" },
  { id: "process", label: "What happens next" },
  { id: "counter", label: "Counter-notification" },
  { id: "repeat", label: "Repeat infringers" },
  { id: "non-dmca", label: "Outside the United States" },
];

export default function DmcaPage() {
  const siteName = getSiteName();
  const email = getContactEmail();

  return (
    <StaticPage
      title="DMCA Policy"
      intro={`${siteName} responds to copyright complaints under the Digital Millennium Copyright Act. If a listing on this site uses your work without permission, send a notice to ${email} and we will act on it.`}
      toc={TOC}
    >
      <Section id="policy" title="Our policy">
        <p>
          We respect the rights of copyright owners and respond to proper notices under Title 17, United States Code,
          Section 512 (the Digital Millennium Copyright Act). When we receive a valid notice about a listing, we remove
          or disable access to the listing or to the material named in the notice, and we do the same for any repeat
          infringers where the law requires it.
        </p>
        <p>
          {siteName} hosts descriptions and links, not the application files themselves. A notice can ask for the removal
          of a listing, of a screenshot, of an icon or of a link to a hosted file. Where the complaint is only about the
          hosted file, contact the hosting provider as well, because the file is under its control.
        </p>
      </Section>

      <Section id="notice" title="Filing a notice">
        <p>To be actionable, a notice must include all of the following, in English where possible:</p>
        <ol className="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-accent-400">
          <li>A description of the copyrighted work you believe has been infringed, for example the name of the app and the version that you published.</li>
          <li>The exact address of the page on this site that contains the material, such as the listing page or its download page. Do not send search results or the home page.</li>
          <li>Your name, mailing address, telephone number and email address.</li>
          <li>A statement that you have a good-faith belief that the use is not authorised by the copyright owner, its agent or the law.</li>
          <li>A statement that the information in the notice is accurate and, under penalty of perjury, that you are the copyright owner or are authorised to act on the owner&apos;s behalf.</li>
          <li>Your physical or electronic signature.</li>
        </ol>
        <p>
          Send the notice to{" "}
          <a
            href={`mailto:${email}?subject=${encodeURIComponent("DMCA notice")}`}
            className="font-medium text-accent-400 hover:text-accent-300 hover:underline"
          >
            {email}
          </a>{" "}
          with the subject line &ldquo;DMCA notice&rdquo;. Incomplete notices cannot be processed until the missing
          information arrives.
        </p>
      </Section>

      <Section id="process" title="What happens next">
        <p>
          We confirm receipt of a complete notice within two business days and review it against the listing. When the
          notice is valid we remove or disable the material and update the listing, the category pages and the sitemap so
          that it disappears from the public site. If we forwarded the notice to the party who submitted the material, we
          will also send you the address we used, if that party files a counter-notification.
        </p>
        <p>
          Under 17 U.S.C. § 512(f), anyone who knowingly misrepresents that material is infringing, or that it was
          removed by mistake, can be liable for damages. Please make sure the notice is accurate before you send it.
        </p>
      </Section>

      <Section id="counter" title="Counter-notification">
        <p>
          If your material was removed by mistake or you have the right to use it, you can send a counter-notification to
          the same email address. It must contain your name, address and telephone number, the address of the material
          before it was removed, a statement under penalty of perjury that you have a good-faith belief that the material
          was removed by mistake, and your consent to the jurisdiction of the federal district court for the judicial
          district in which your address is located, or, if your address is outside the United States, for any judicial
          district in which the site operator may be found. We will send the counter-notification to the original
          complainant and restore the material not less than ten, nor more than fourteen, business days after receiving it,
          unless the complainant informs us that it has filed a court action against you.
        </p>
      </Section>

      <Section id="repeat" title="Repeat infringers">
        <p>
          When a listing is removed after a valid notice, we record the notice against the listing and against the source
          that submitted it. Listings that receive repeated valid notices are removed permanently and their source is
          blocked from being suggested again. Trademark or other non-copyright complaints are handled through the same
          address with the same information.
        </p>
      </Section>

      <Section id="non-dmca" title="Outside the United States">
        <p>
          You do not have to be in the United States to use this process. Rights holders in other countries can send the
          same information and name the law they rely on, and we treat the request the same way. Questions about this
          policy go to{" "}
          <a href={`mailto:${email}`} className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            {email}
          </a>
          ; general corrections are described on the{" "}
          <Link href="/contact" className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            contact page
          </Link>
          .
        </p>
        <p className="text-sm text-ink-400">Last updated: {LAST_UPDATED}</p>
      </Section>
    </StaticPage>
  );
}
