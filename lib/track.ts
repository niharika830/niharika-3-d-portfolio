import { inject, pageview } from "@vercel/analytics";

let started = false;
const seen = new Set<string>();

/** Start Vercel Web Analytics (no cookies). Call once in the browser. */
export function startAnalytics() {
  if (started) return;
  started = true;
  inject({ debug: false });
}

/**
 * Count that a visitor opened something, once per visit.
 * It is sent as a page view of "/open/…" because Vercel's free plan
 * has no custom events. Look for these under Analytics → Pages.
 */
export function trackOpen(kind: "project" | "demo" | "view", id: string) {
  const path = `/open/${kind}/${id}`;
  if (seen.has(path)) return;
  seen.add(path);
  pageview({ path, route: path });
}
