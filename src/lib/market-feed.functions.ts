import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { FEED_WEBHOOK_BASE, type FeedEndpoint } from "@/lib/market-feed-endpoint";

export const readMarketFeed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ endpoint: z.enum(["index", "sectors", "pulse", "watchlist", "portfolio"]) }))
  .handler(async ({ data }): Promise<string> => {
    const key = process.env["N8N_API_KEY"];
    const lovableKey = process.env["LOVABLE_API_KEY"];
    if (!key || !lovableKey) throw new Error("The market feed connection is unavailable.");
    const response = await fetch(`${FEED_WEBHOOK_BASE}${data.endpoint satisfies FeedEndpoint}`, {
      headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": key },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const body = await response.text();
      console.error(`Market feed failed [${response.status}]: ${body}`);
      throw new Error(`Market feed failed [${response.status}]: ${body}`);
    }
    return response.text();
  });