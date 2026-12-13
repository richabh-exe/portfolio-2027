import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
import { posthogRelayPath } from "@/lib/posthog";

/**
 * /creative is deliberately left crawlable: it carries its own noindex,
 * and a crawler that is blocked here would never read it.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", `${posthogRelayPath}/`] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
