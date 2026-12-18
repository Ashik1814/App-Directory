import type { Metadata } from "next";
import Link from "next/link";
import { Section, StaticPage } from "@/components/StaticPage";
import { pageMetadata } from "@/lib/metadata";
import { getContactEmail, getSiteName } from "@/lib/seo";

export const revalidate = 3600;

const LAST_UPDATED = "December 17, 2026";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us - Report Broken Links, Suggest Apps, Ask Questions",
  description:
    "How to reach the team behind this Android app directory: report a broken download link, request an update, suggest an app, ask about partnerships or send a copyright notice.",
  path: "/contact",
});

const TOC = [
  { id: "email", label: "Email us" },
  { id: "broken-link", label: "Report a broken link" },
  { id: "suggest", label: "Suggest or update an app" },
  { id: "other", label: "Other requests" },
  { id: "response", label: "What happens next" },
];

export default function ContactPage() {
  const siteName = getSiteName();
  const email = getContactEmail();
  const mail = (subject: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  return (
    <StaticPage
      title="Contact us"
      intro={`The fastest way to reach the ${siteName} team is email. We read every message and answer as quickly as we can, usually within a few business days.`}
      toc={TOC}
    >
      <Section id="email" title="Email us">
        <p>
          Write to{" "}
          <a href={`mailto:${email}`} className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            {email}
          </a>
          . Plain email is the only channel: there is no account to create and no contact form, so nothing you send us is
          stored on this website. Pick a subject below to start with the details pre-filled.
        </p>
        <ul className="list-disc space-y-2 pl-5 marker:text-accent-400">
          <li>
            <a href={mail("Broken download link")} className="text-accent-400 hover:text-accent-300 hover:underline">
              Broken download link
            </a>
          </li>
          <li>
            <a href={mail("App update request")} className="text-accent-400 hover:text-accent-300 hover:underline">
              Request an app update
            </a>
          </li>
          <li>
            <a href={mail("Suggest an app")} className="text-accent-400 hover:text-accent-300 hover:underline">
              Suggest a new app
            </a>
          </li>
          <li>
            <a href={mail("Copyright / DMCA notice")} className="text-accent-400 hover:text-accent-300 hover:underline">
              Copyright or DMCA notice
            </a>
          </li>
          <li>
            <a href={mail("Partnership")} className="text-accent-400 hover:text-accent-300 hover:underline">
              Partnership or advertising
            </a>
          </li>
        </ul>
      </Section>

      <Section id="broken-link" title="Report a broken link">
        <p>
          Link reports are the messages we act on fastest. Include the app name, the version from the download page, the
          button you pressed (download or mirror) and what you saw after pressing it: an error page, a quota message, a
          removed file or something else. A screenshot helps but is not required.
        </p>
        <p>
          If you maintain the hosted file yourself and can share a fresh link, send it with the same details and we will
          add it as the new primary or mirror link after a quick check.
        </p>
      </Section>

      <Section id="suggest" title="Suggest or update an app">
        <p>
          Tell us the app name, the developer, the version you are looking for and, if you have it, a link to the official
          listing or the build you want indexed. We check that the information is consistent and that a working external
          link exists before a listing is published. We do not list apps that contain malware, lockers behind surveys, or
          builds we cannot verify.
        </p>
      </Section>

      <Section id="other" title="Other requests">
        <p>
          Copyright and trademark owners should use the notice format on the{" "}
          <Link href="/dmca" className="font-medium text-accent-400 hover:text-accent-300 hover:underline">
            DMCA page
          </Link>{" "}
          so the request can be processed without back-and-forth. For advertising, sponsored placements or category
          partnerships, include the company name and what you have in mind. Sponsored placements are always labelled as
          such on the site.
        </p>
      </Section>

      <Section id="response" title="What happens next">
        <p>
          Every message is read by a person. Link fixes and obvious corrections are usually live within two business days;
          larger updates and legal requests can take longer because each one is checked against the listing before it goes
          out. If you have not heard back after ten business days, send the message again with the original date in the
          subject line.
        </p>
        <p className="text-sm text-ink-400">Last updated: {LAST_UPDATED}</p>
      </Section>
    </StaticPage>
  );
}
