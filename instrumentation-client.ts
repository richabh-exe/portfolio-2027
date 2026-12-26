import { posthogHosts, posthogRelayPath } from "@/lib/posthog";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

/**
 * PostHog is the largest script on the site, bigger than React. It loads once
 * the page has loaded and the browser has a spare moment, so it never competes
 * with the first paint or hydration. A visit that ends before then isn't
 * counted, and a session recording starts that much later.
 */
async function startAnalytics(token: string, host: string) {
  const { default: posthog } = await import("posthog-js");
  // Start it in a task of its own: loading it and starting it back to back
  // would block the page for twice as long on a slow phone.
  await new Promise((resolve) => setTimeout(resolve));
  posthog.init(token, {
    // Events go through the site's own relay (next.config.ts); links into
    // PostHog, such as the toolbar, still use the PostHog app.
    api_host: posthogRelayPath,
    ui_host: posthogHosts(host).app,
    defaults: "2026-08-30",
  });
}

// Builds without a token, such as previews with no env set, skip analytics.
if (token && host) {
  // A blocked or failed download only means this visit isn't counted.
  const start = () => void startAnalytics(token, host).catch(() => {});
  const whenIdle = () => {
    // Older Safari has no requestIdleCallback.
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 2000 });
    else setTimeout(start, 200);
  };
  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle, { once: true });
}
