// PostHog requests go through this same-site path, rewritten in next.config.ts,
// so blocklists that match PostHog's own domains don't drop visitors' events.
export const posthogRelayPath = "/relay";

// NEXT_PUBLIC_POSTHOG_HOST is the ingestion host, such as https://us.i.posthog.com.
// PostHog serves its scripts from the matching -assets host and its app from the
// host without the ".i".
export function posthogHosts(ingestHost: string) {
  return {
    ingest: ingestHost,
    assets: ingestHost.replace(".i.posthog.com", "-assets.i.posthog.com"),
    app: ingestHost.replace(".i.posthog.com", ".posthog.com"),
  };
}
