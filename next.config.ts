import type { NextConfig } from "next";
import { posthogHosts, posthogRelayPath } from "./lib/posthog";

const posthogIngestHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;

function posthogRewrites() {
  if (!posthogIngestHost) return [];
  const { ingest, assets } = posthogHosts(posthogIngestHost);
  // The asset rules must come before the catch-all.
  return [
    { source: `${posthogRelayPath}/static/:path*`, destination: `${assets}/static/:path*` },
    { source: `${posthogRelayPath}/array/:path*`, destination: `${assets}/array/:path*` },
    { source: `${posthogRelayPath}/:path*`, destination: `${ingest}/:path*` },
  ];
}

/**
 * URLs from the portfolio that was on this domain until 2026-12-22. Each one
 * goes to the part of this site that replaced it. Anything without a real
 * replacement should stay a 404, not land on the homepage.
 */
const oldUrls = [
  ["/about", "/#about"],
  ["/work", "/#work"],
  ["/work/life-os", "/writing/life-os"],
  ["/work/richabh-com", "/#work"],
  ["/lab", "/#lab"],
  ["/contact", "/#contact"],
  ["/links", "/#elsewhere"],
];

const nextConfig: NextConfig = {
  redirects() {
    return oldUrls.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async rewrites() {
    return [
      { source: "/api/contact", destination: "https://life-os-app-teal.vercel.app/api/enquiry" },
      ...posthogRewrites(),
    ];
  },
  // PostHog's API paths end in a slash (/e/, /flags/), which Next.js would
  // otherwise redirect away before the relay rewrite runs.
  skipTrailingSlashRedirect: true,
  cacheComponents: true,
  experimental: {
    // The app has two root layouts ((site) and (creative)), so URLs that
    // match no route get app/global-not-found.tsx.
    globalNotFound: true,
    // By default the build merges /creative's font list into a stylesheet that
    // the Kosh UI case study loads too, so that page downloaded 59 KB of fonts
    // it never shows. A low request cost keeps small stylesheets apart.
    cssChunking: { type: "graph", requestCost: 2000 },
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
