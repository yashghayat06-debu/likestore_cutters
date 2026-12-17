import type { Metadata } from "next";
import type { ParsedCatalogQuery } from "@/lib/catalog-filter";
import type { FaqEntry } from "@/lib/faq-data";
import type { SiteContentConfig } from "@/lib/store-settings";
import { getBaseUrl } from "@/lib/url";

export const SITE_NAME = "Likedesign Cutters";
export const SITE_LEGAL_NAME = "Likedesign Cutters Industrial Tooling Pvt. Ltd.";
export const DEFAULT_TITLE =
  "Likedesign Cutters — Industrial CNC Tools, Carbide Inserts & Precision Tooling";
export const DEFAULT_DESCRIPTION =
  "Pan-India industrial B2B & B2C storefront for CNC carbide inserts, DIN6499B ER collets, BT40 tool holders, pull studs, solid carbide cutters, and Insize metrology instruments with 18% GST invoicing.";

export const DEFAULT_OG_IMAGE_PATH = "/opengraph-image";
export const DEFAULT_TWITTER_IMAGE_PATH = "/twitter-image";

export const DEFAULT_KEYWORDS: ReadonlyArray<string> = [
  "Likedesign Cutters",
  "CNC cutting tools India",
  "carbide inserts",
  "DIN6499B ER collets",
  "BT40 tool holders",
  "pull studs",
  "solid carbide endmills",
  "indexable U-drills",
  "Insize metrology instruments",
  "18% GST tax invoice tooling",
  "industrial B2B tooling",
  "Tabikut",
  "Mars-Tech",
  "Ceratizit",
  "Turnmax",
];

const RASTER_IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i;

export function isRasterImagePath(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.toLowerCase().endsWith(".svg")) return false;
  return RASTER_IMAGE_EXT_RE.test(trimmed);
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  const baseUrl = getBaseUrl();
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalizedPath = pathOrUrl.startsWith("/")
    ? pathOrUrl
    : `/${pathOrUrl}`;
  return `${baseUrl}${normalizedPath}`;
}

export function dedupeKeywords(
  extra: ReadonlyArray<string | null | undefined> = []
): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];

  for (const raw of [...extra, ...DEFAULT_KEYWORDS]) {
    const cleaned = raw?.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(cleaned);
  }

  return merged.slice(0, 24);
}

export function buildVerificationConfig(): Metadata["verification"] | undefined {
  const google = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const yandex = process.env.YANDEX_SITE_VERIFICATION?.trim();
  const bing = process.env.BING_SITE_VERIFICATION?.trim();

  if (!google && !yandex && !bing) {
    return undefined;
  }

  return {
    ...(google ? { google } : {}),
    ...(yandex ? { yandex } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}

export function buildRootMetadata(): Metadata {
  const verification = buildVerificationConfig();

  return {
    metadataBase: new URL(getBaseUrl()),
    applicationName: SITE_NAME,
    title: {
      default: DEFAULT_TITLE,
      template: `%s | ${SITE_NAME}`,
    },
    description: DEFAULT_DESCRIPTION,
    keywords: [...DEFAULT_KEYWORDS],
    authors: [{ name: SITE_LEGAL_NAME, url: "/" }],
    creator: SITE_NAME,
    publisher: SITE_LEGAL_NAME,
    category: "Industrial CNC Tooling & Hardware",
    classification: "Industrial B2B & B2C E-Commerce",
    referrer: "origin-when-cross-origin",
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: SITE_NAME,
    },
    formatDetection: {
      telephone: false,
      address: false,
      email: false,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    ...(verification ? { verification } : {}),
    openGraph: {
      type: "website",
      locale: "en_IN",
      countryName: "India",
      siteName: SITE_NAME,
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      url: "/",
      images: [
        {
          url: DEFAULT_OG_IMAGE_PATH,
          width: 1200,
          height: 630,
          alt: DEFAULT_TITLE,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      images: [
        {
          url: DEFAULT_TWITTER_IMAGE_PATH,
          width: 1200,
          height: 630,
          alt: DEFAULT_TITLE,
        },
      ],
    },
  };
}

export interface SeoMetadataOptions {
  title: string;
  absoluteTitle?: string;
  description: string;
  canonicalPath?: string;
  keywords?: ReadonlyArray<string | null | undefined>;
  ogType?: "website" | "article";
  ogImage?: {
    url: string;
    width?: number;
    height?: number;
    alt?: string;
  };
  twitterImage?: {
    url: string;
    width?: number;
    height?: number;
    alt?: string;
  };
  useColocatedOgImages?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
  articleAuthors?: string[];
  noIndex?: boolean;
  follow?: boolean;
  noCache?: boolean;
  pagination?: {
    previous?: string;
    next?: string;
  };
  other?: Record<string, string | number | Array<string | number>>;
}

export function buildSeoMetadata(options: SeoMetadataOptions): Metadata {
  const resolvedTitleText = options.absoluteTitle ?? options.title;
  const fullSocialTitle = options.absoluteTitle
    ? options.absoluteTitle
    : `${options.title} | ${SITE_NAME}`;
  const description = options.description.trim();
  const isIndexable = !options.noIndex;
  const shouldFollow = options.follow ?? isIndexable;

  const ogImageDescriptor = options.ogImage ?? {
    url: DEFAULT_OG_IMAGE_PATH,
    width: 1200,
    height: 630,
    alt: fullSocialTitle,
  };

  const twitterImageDescriptor = options.twitterImage ??
    options.ogImage ?? {
      url: DEFAULT_TWITTER_IMAGE_PATH,
      width: 1200,
      height: 630,
      alt: fullSocialTitle,
    };

  const baseOpenGraph = {
    locale: "en_IN",
    countryName: "India",
    siteName: SITE_NAME,
    title: fullSocialTitle,
    description,
    ...(options.canonicalPath ? { url: options.canonicalPath } : {}),
    ...(options.useColocatedOgImages ? {} : { images: [ogImageDescriptor] }),
  };

  const openGraph: Metadata["openGraph"] =
    options.ogType === "article"
      ? {
          ...baseOpenGraph,
          type: "article",
          ...(options.publishedTime
            ? { publishedTime: options.publishedTime }
            : {}),
          ...(options.modifiedTime
            ? { modifiedTime: options.modifiedTime }
            : {}),
          ...(options.section ? { section: options.section } : {}),
          ...(options.tags?.length ? { tags: options.tags } : {}),
          ...(options.articleAuthors?.length
            ? { authors: options.articleAuthors }
            : {}),
        }
      : {
          ...baseOpenGraph,
          type: "website",
        };

  return {
    title: options.absoluteTitle
      ? { absolute: options.absoluteTitle }
      : resolvedTitleText,
    description,
    keywords: dedupeKeywords(options.keywords),
    ...(options.canonicalPath
      ? {
          alternates: {
            canonical: options.canonicalPath,
          },
        }
      : {}),
    ...(options.pagination ? { pagination: options.pagination } : {}),
    robots: isIndexable
      ? {
          index: true,
          follow: shouldFollow,
          googleBot: {
            index: true,
            follow: shouldFollow,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        }
      : {
          index: false,
          follow: shouldFollow,
          ...(options.noCache ? { nocache: true } : {}),
          googleBot: {
            index: false,
            follow: shouldFollow,
            noimageindex: true,
          },
        },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: fullSocialTitle,
      description,
      ...(options.useColocatedOgImages
        ? {}
        : { images: [twitterImageDescriptor] }),
    },
    ...(options.other ? { other: options.other } : {}),
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildFaqJsonLd(faqs: ReadonlyArray<FaqEntry>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export function buildOrganizationJsonLd(siteContent: SiteContentConfig) {
  const baseUrl = getBaseUrl();
  const pinMatch = /\b([1-9][0-9]{5})\b/.exec(siteContent.address);
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "HardwareStore"],
    name: siteContent.brandName,
    legalName: siteContent.legalCompanyName,
    url: baseUrl,
    logo: `${baseUrl}/icon`,
    image: `${baseUrl}/opengraph-image`,
    description: DEFAULT_DESCRIPTION,
    email: siteContent.email,
    telephone: siteContent.phone,
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: siteContent.address,
      addressLocality: "Pune",
      addressRegion: siteContent.warehouseState,
      postalCode: pinMatch?.[1] ?? "412105",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteContent.phone,
      email: siteContent.email,
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
  };
}

export function buildWebSiteJsonLd(brandName: string) {
  const baseUrl = getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: brandName,
    url: baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function hasActiveCatalogFilters(parsed: ParsedCatalogQuery): boolean {
  return Boolean(
    parsed.q ||
      parsed.subs.length > 0 ||
      parsed.brands.length > 0 ||
      parsed.availability !== "all" ||
      parsed.minPrice !== undefined ||
      parsed.maxPrice !== undefined ||
      parsed.specs.length > 0 ||
      parsed.sort !== "featured"
  );
}

export function buildPaginatedMetadata(
  basePath: string,
  parsed: ParsedCatalogQuery
): {
  hasFilters: boolean;
  canonicalPath: string;
  pagination?: { previous?: string };
} {
  const hasFilters = hasActiveCatalogFilters(parsed);
  if (hasFilters) {
    return {
      hasFilters: true,
      canonicalPath: basePath,
    };
  }

  const canonicalPath =
    parsed.page > 1 ? `${basePath}?page=${parsed.page}` : basePath;
  const pagination =
    parsed.page > 1
      ? {
          previous:
            parsed.page === 2 ? basePath : `${basePath}?page=${parsed.page - 1}`,
        }
      : undefined;

  return {
    hasFilters: false,
    canonicalPath,
    pagination,
  };
}
