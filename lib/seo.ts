/**
 * Search and sharing metadata for the main site.
 *
 * Next.js merges metadata shallowly: a page that sets `openGraph` replaces
 * the layout's whole `openGraph` object. So every page builds its metadata
 * here, with its own canonical URL and og:url, instead of inheriting the
 * homepage's.
 */
import type { Metadata } from "next";
import shareCard from "@/app/(site)/share-card.png";
import { site, socials, skills } from "./content";

/**
 * Indexable pages. Update a page's `updated` date when its content
 * changes; the sitemap and the structured data read it.
 */
export const pages = {
  home: { path: "/", updated: "2026-12-13" },
  koshCaseStudy: { path: "/writing/kosh-ui", published: "2026-12-09", updated: "2026-12-13" },
  resume: { path: "/resume", updated: "2026-12-13" },
} as const;

export function absoluteUrl(path: string) {
  return new URL(path, site.url).toString();
}

type Image = { url: string; width: number; height: number; alt: string };

/**
 * The default social card. It's set explicitly on every page: a page's own
 * `openGraph` would otherwise drop an opengraph-image file inherited from
 * a parent segment.
 */
const defaultImage: Image = {
  url: shareCard.src,
  width: shareCard.width,
  height: shareCard.height,
  alt: "Richabh. Rishabh Shukla, motion-first frontend developer. Portfolio 2027.",
};

type PageSeo = {
  path: string;
  /** Omit on the homepage to use the layout's default title. */
  title?: string;
  description: string;
  /** A page-specific social card. Defaults to share-card.png. */
  image?: Image;
  article?: { published: string; updated: string };
};

export function pageMetadata({ path, title, description, image = defaultImage, article }: PageSeo): Metadata {
  const shareTitle = title ?? site.title;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: site.name,
      locale: "en_IN",
      url: path,
      title: shareTitle,
      description,
      images: [image],
      ...(article
        ? {
            type: "article",
            publishedTime: article.published,
            modifiedTime: article.updated,
            authors: [site.url],
          }
        : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      site: "@_richabh",
      creator: "@_richabh",
      title: shareTitle,
      description,
      images: [image],
    },
  };
}

/* ── Structured data (JSON-LD) ──────────────────────────────── */

const ids = {
  person: absoluteUrl("/#person"),
  website: absoluteUrl("/#website"),
};

/** A reference to the Person described on the homepage. */
export const personRef = { "@id": ids.person };

export function personJsonLd() {
  return {
    "@type": "Person",
    "@id": ids.person,
    name: site.legalName,
    alternateName: site.name,
    url: site.url,
    email: `mailto:${site.email}`,
    jobTitle: site.jobTitle,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressCountry: site.location.countryCode,
    },
    sameAs: socials.flatMap((s) => (s.href ? [s.href] : [])),
    knowsAbout: skills,
  };
}

export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: site.url,
        name: site.name,
        alternateName: site.legalName,
        description: site.description,
        inLanguage: "en",
        publisher: personRef,
      },
      {
        "@type": "ProfilePage",
        "@id": absoluteUrl("/#profile"),
        url: site.url,
        name: site.title,
        isPartOf: { "@id": ids.website },
        mainEntity: personRef,
        dateModified: pages.home.updated,
        inLanguage: "en",
      },
      personJsonLd(),
    ],
  };
}

/** Render JSON-LD, escaping "<" so the payload can't close the script tag. */
export function jsonLdScript(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
