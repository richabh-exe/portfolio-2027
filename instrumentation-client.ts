import posthog from "posthog-js";
import { posthogHosts, posthogRelayPath } from "@/lib/posthog";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

// Builds without a token, such as previews with no env set, skip analytics.
if (token && host) {
  posthog.init(token, {
    // Events go through the site's own relay (next.config.ts); links into
    // PostHog, such as the toolbar, still use the PostHog app.
    api_host: posthogRelayPath,
    ui_host: posthogHosts(host).app,
    defaults: "2026-08-30",
  });
}
