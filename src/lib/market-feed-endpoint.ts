/**
 * The single place that names the saved market feed's address.
 *
 * Both the signed-in read path (market-feed.functions.ts) and the nightly close
 * route build their request from this base, so pointing the app at a different
 * n8n feed is a one-line change instead of two that can disagree.
 */
export const FEED_WEBHOOK_BASE =
  "https://connector-gateway.lovable.dev/n8n/webhook/8a691ba9-b014-4845-b866-3dd287fa20f8/equitylabz/";

export const FEED_ENDPOINTS = ["index", "sectors", "pulse", "watchlist", "portfolio"] as const;
export type FeedEndpoint = (typeof FEED_ENDPOINTS)[number];
