import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";
import { pageMetadata } from "@/lib/metadata";
import { getContactEmail, getSiteName } from "@/lib/seo";

export const revalidate = 3600;

const LAST_UPDATED = "December 17, 2026";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy - Cookies, Logs and Search Data",
  description:
    "What this Android app directory does and does not collect: no visitor accounts, no tracking cookies for readers, standard server logs, search terms in the URL and third-party hosting services.",
  path: "/privacy-policy",
});

const TOC = [
  { id: "scope", label: "Who this covers" },
  { id: "cookies", label: "Cookies" },
  { id: "logs", label: "Server logs and search" },
  { id: "third-parties", label: "Third-party services" },
  { id: "rights", label: "Your choices" },
  { id: "changes", label: "Changes" },
];

export default function PrivacyPolicyPage() {
  const siteName = getSiteName();
  const email = getContactEmail();

  return (
    <StaticPage
      title="Privacy Policy"
      intro={`This policy explains what ${siteName} collects from visitors, what it does with that data and the choices you have. It was last updated on ${LAST_UPDATED}.`}
      toc={TOC}
    >
      <Section id="scope" title="Who this covers">
        <p>
          This policy covers everyone who browses {siteName}. Reading the catalog, sorting it, searching and opening app
          pages never requires an account: we do not ask visitors to sign up and we do not build profiles of individual
          readers. Only the site operators who sign in to the admin panel have credentials, and those are covered by the
          internal rules for editors, not by this policy.
        </p>
        <p>
          Our services are not directed at children under the age of 13, and we do not knowingly collect personal
          information from them. If you believe a child has sent us personal information, contact us and we will delete it.
        </p>
      </Section>

      <Section id="cookies" title="Cookies">
        <p>
          Readers receive no cookies from this site. The only cookie the site can set is a signed session cookie that is
          created when an administrator or editor logs in to the admin panel; it stores a role and the login name, is
          marked HttpOnly so scripts in the page cannot read it, and expires when the session ends or the login period
          lapses.
        </p>
        <p>
          We do not run advertising networks, retargeting pixels or third-party analytics at the time of writing. If that
          changes, this section will list every vendor, what it stores and how to opt out, before the change goes live.
        </p>
      </Section>

      <Section id="logs" title="Server logs and search">
        <p>
          Like every website, this site is delivered through a hosting provider that keeps standard technical logs for a
          limited period: the IP address making the request, the date and time, the browser identifier, the page requested
          and the referring page. Those logs are used to keep the site secure, to diagnose errors and to understand which
          categories are popular, and they are not combined into individual profiles or sold to anyone.
        </p>
        <p>
          Search terms are passed in the address of the results page ({"?q=..."}), so a search term can appear in those
          logs and in your own browser history. The live search that powers the suggestions drop-down sends the text you
          type to our own search endpoint, and nothing else is done with it beyond returning matching app names.
        </p>
      </Section>

      <Section id="third-parties" title="Third-party services">
        <p>
          The download buttons lead away from {siteName} to hosting services that are not operated by us. Once you leave,
          the privacy policy of the destination applies, including any cookies, accounts or download rules it has. We have
          no control over and no access to the data those services collect.
        </p>
        <p>
          If you email us, we keep your message and your email address only as long as needed to handle the request and to
          have a record of what was agreed. Email itself is not an encrypted channel, so please do not send passwords,
          payment details or identity documents.
        </p>
      </Section>

      <Section id="rights" title="Your choices">
        <p>
          Because readers get no tracking cookies, there is nothing to opt out of on this site; you can still clear the
          history and cache in your browser at any time. If you are in a region with data protection laws that give you
          access, correction or deletion rights, such as the EU General Data Protection Regulation, you can exercise them
          by writing to{" "}
          <a href={`mailto:${email}`} className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            {email}
          </a>
          , and we will respond within the period those laws require.
        </p>
      </Section>

      <Section id="changes" title="Changes">
        <p>
          When this policy changes, the date at the top of the page changes with it. Material changes, such as adding an
          analytics vendor or a new type of data, are announced on the{" "}
          <Link href="/about" className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            about page
          </Link>{" "}
          before they take effect. Questions about this policy go to{" "}
          <a href={`mailto:${email}`} className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            {email}
          </a>
          .
        </p>
      </Section>
    </StaticPage>
  );
}
