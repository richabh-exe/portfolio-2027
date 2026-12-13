import type { MetadataRoute } from "next";
import { absoluteUrl, pages } from "@/lib/seo";

/**
 * Indexable pages only (/creative is noindex). Dates come from lib/seo.ts
 * rather than new Date(), so the sitemap stays static under Cache
 * Components and lastmod only changes when a page does.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(pages).map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: page.updated,
  }));
}
