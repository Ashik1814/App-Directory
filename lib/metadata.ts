import type { Metadata } from "next";
import { absoluteUrl, getSiteName } from "./seo";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  absolute?: boolean;
  index?: boolean;
};

export function pageMetadata({ title, description, path, image, absolute = false, index = true }: PageMetadataInput): Metadata {
  const images = image ? [{ url: absoluteUrl(image), width: 512, height: 512, alt: title }] : undefined;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: path,
      siteName: getSiteName(),
      locale: "en_US",
      type: "website",
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary",
      title,
      description,
      ...(images ? { images: images.map((entry) => entry.url) } : {}),
    },
  };
}
