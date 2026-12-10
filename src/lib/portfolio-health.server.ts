import { FEED_WEBHOOK_BASE, type FeedEndpoint } from "./market-feed-endpoint";
/** Same protected feed connection as account screens; never accepts a client URL. */
export async function fetchHealthFeed(endpoint: FeedEndpoint): Promise<unknown> {
  const key = process.env["N8N_API_KEY"];
  const gatewayKey = process.env["LOVABLE_API_KEY"];
  if (!key || !gatewayKey) throw new Error("Market verification is temporarily unavailable");
  const response = await fetch(`${FEED_WEBHOOK_BASE}${endpoint}`, {
    headers: { Authorization: `Bearer ${gatewayKey}`, "X-Connection-Api-Key": key },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Market verification is temporarily unavailable");
  return response.json();
}
