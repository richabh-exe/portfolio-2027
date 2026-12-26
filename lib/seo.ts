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
import { site, socials, skills, writing } from "./content";

/**
 * Indexable pages. Update a page's `updated` date when its content
 * changes; the sitemap and the structured data read it.
 */
export const pages = {
  home: { path: "/", updated: "2026-12-26" },
  writing: { path: "/writing", updated: "2026-12-26" },
  koshCaseStudy: { path: "/writing/kosh-ui", published: "2026-12-09", updated: "2026-12-26" },
  poochoCaseStudy: { path: "/writing/poocho", published: "2026-12-26", updated: "2026-12-26" },
  lifeOsCaseStudy: { path: "/writing/life-os", published: "2026-12-26", updated: "2026-12-26" },
  resume: { path: "/resume", updated: "2026-12-26" },
} as const;

export function absoluteUrl(path: string) {
  return new URL(path, site.url).toString();
}

type Image = { url: string; width: number; height: number; alt: string };

/** The case studies under /writing, newest first. Copy is in lib/content.ts under the same keys. */
export const caseStudies = ["poochoCaseStudy", "lifeOsCaseStudy", "koshCaseStudy"] as const;
export type CaseStudyKey = (typeof caseStudies)[number];

/**
 * The default social card. It's set explicitly on every page: a page's own
 * `openGraph` would otherwise drop an opengraph-image file inherited from
 * a parent segment.
 */
const defaultImage: Image = {
  url: shareCard.src,
  width: shareCard.width,
  height: shareCard.height,
  alt: "The name Richabh in huge type with a smiling orange star standing on the last letter, and the line “Motion, engineered into the interface.”",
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
    sameAs: socials.map((s) => s.href),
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

export function resumeJsonLd(title: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": absoluteUrl(`${pages.resume.path}#profile`),
        url: absoluteUrl(pages.resume.path),
        name: title,
        isPartOf: { "@id": ids.website },
        mainEntity: personRef,
        dateModified: pages.resume.updated,
        inLanguage: "en",
      },
      personJsonLd(),
    ],
  };
}

export function writingJsonLd(description: string) {
  const author = { ...personRef, "@type": "Person", name: site.legalName, url: site.url };
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl(`${pages.writing.path}#collection`),
    url: absoluteUrl(pages.writing.path),
    name: writing.title,
    description,
    isPartOf: { "@id": ids.website },
    dateModified: pages.writing.updated,
    inLanguage: "en",
    author,
    hasPart: [
      ...caseStudies.map((key) => ({
        "@type": "Article",
        headline: writing[key].title,
        url: absoluteUrl(pages[key].path),
        datePublished: pages[key].published,
        author,
      })),
      ...writing.elsewhere.map((post) => ({
        "@type": "Article",
        headline: post.title,
        url: post.href,
        datePublished: post.published,
        author,
      })),
    ],
  };
}

/** Metadata and structured data for one case study, from the same facts the page shows. */
export function caseStudySeo(key: CaseStudyKey, { name, image, about }: { name: string; image: Image; about: object }) {
  const page = pages[key];
  const { title: headline, summary: description } = writing[key];
  const author = { ...personRef, "@type": "Person", name: site.legalName, url: site.url };
  return {
    metadata: pageMetadata({
      path: page.path,
      title: `${name}: ${headline[0].toLowerCase()}${headline.slice(1)}`,
      description,
      image,
      article: { published: page.published, updated: page.updated },
    }),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline,
      description,
      url: absoluteUrl(page.path),
      mainEntityOfPage: absoluteUrl(page.path),
      image: [absoluteUrl(image.url)],
      datePublished: page.published,
      dateModified: page.updated,
      inLanguage: "en",
      author,
      publisher: author,
      about,
    },
  };
}

/** Render JSON-LD, escaping "<" so the payload can't close the script tag. */
export function jsonLdScript(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
