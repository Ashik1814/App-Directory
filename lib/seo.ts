export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function getSiteName(): string {
  return process.env.NEXT_PUBLIC_SITE_NAME || "APKDeck";
}

export function getContactEmail(): string {
  return process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@example.com";
}

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${getSiteUrl()}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

const CATEGORY_SCHEMA_TYPES: Array<{ test: RegExp; type: string }> = [
  { test: /game|arcade|puzzle/i, type: "GameApplication" },
  { test: /video|multimedia/i, type: "MultimediaApplication" },
  { test: /photo|camera|image/i, type: "PhotoApplication" },
  { test: /music|audio/i, type: "MusicApplication" },
  { test: /communicat|messag|social/i, type: "CommunicationApplication" },
  { test: /entertain|stream|video/i, type: "EntertainmentApplication" },
  { test: /productiv|office|note|task/i, type: "ProductivityApplication" },
  { test: /tool|utilit|file/i, type: "UtilitiesApplication" },
];

export function schemaCategoryType(categoryName: string): string {
  const match = CATEGORY_SCHEMA_TYPES.find((entry) => entry.test.test(categoryName));
  return match ? match.type : "UtilitiesApplication";
}

export type JsonLdAppInput = {
  name: string;
  slug: string;
  seoTitle: string;
  metaDescription: string;
  developer: string;
  packageName: string | null;
  version: string;
  fileSize: string;
  androidRequirement: string;
  modLabel: string;
  rating: number;
  ratingCount: number;
  iconUrl: string;
  screenshots: string[];
  modFeatures: string[];
  changelog: string | null;
  categoryName: string;
  createdAt: Date | string;
  updatedAt: Date | string;
};

export function softwareApplicationJsonLd(app: JsonLdAppInput) {
  const downloadUrl = absoluteUrl(`/apps/${app.slug}/download`);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    alternateName: app.seoTitle,
    url: absoluteUrl(`/apps/${app.slug}`),
    downloadUrl,
    installUrl: downloadUrl,
    softwareVersion: app.version,
    operatingSystem: "Android",
    softwareRequirements: app.androidRequirement,
    applicationCategory: schemaCategoryType(app.categoryName),
    applicationSubCategory: app.categoryName,
    genre: app.categoryName,
    description: app.metaDescription,
    abstract: app.metaDescription,
    featureList: app.modFeatures,
    fileSize: app.fileSize,
    releaseNotes: app.changelog || undefined,
    releaseDate: new Date(app.createdAt).toISOString(),
    datePublished: new Date(app.createdAt).toISOString(),
    dateModified: new Date(app.updatedAt).toISOString(),
    developer: { "@type": "Organization", name: app.developer },
    publisher: { "@type": "Organization", name: getSiteName(), url: getSiteUrl() },
    identifier: app.packageName || app.slug,
    image: absoluteUrl(app.iconUrl),
    logo: absoluteUrl(app.iconUrl),
    thumbnailUrl: absoluteUrl(app.iconUrl),
    screenshot: app.screenshots.map((shot) => absoluteUrl(shot)),
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: downloadUrl,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: Number(app.rating.toFixed(1)),
      ratingCount: app.ratingCount,
      bestRating: 5,
      worstRating: 1,
    },
  };
}

export type Crumb = { name: string; path?: string };

export function breadcrumbJsonLd(items: Crumb[]) {
  let position = 0;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item) => {
      position += 1;
      return {
        "@type": "ListItem",
        position,
        name: item.name,
        ...(item.path ? { item: absoluteUrl(item.path) } : {}),
      };
    }),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: getSiteName(),
    url: getSiteUrl(),
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${getSiteUrl()}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function categoryJsonLd(input: {
  categoryName: string;
  slug: string;
  description: string;
  appSlugs: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.categoryName,
    url: absoluteUrl(`/category/${input.slug}`),
    description: input.description,
    isPartOf: { "@type": "WebSite", name: getSiteName(), url: getSiteUrl() },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: input.appSlugs.length,
      itemListElement: input.appSlugs.map((slug, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/apps/${slug}`),
      })),
    },
  };
}
