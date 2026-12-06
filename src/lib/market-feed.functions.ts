import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const readMarketFeed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ endpoint: z.enum(["index", "sectors", "pulse", "watchlist", "portfolio"]) }))
  .handler(async ({ data }): Promise<unknown> => {
    const key = process.env["N8N_API_KEY"];
    const lovableKey = process.env["LOVABLE_API_KEY"];
    if (!key || !lovableKey) throw new Error("The market feed connection is unavailable.");
    const response = await fetch(`https://connector-gateway.lovable.dev/n8n/webhook/8a691ba9-b014-4845-b866-3dd287fa20f8/equitylabz/${data.endpoint}`, {
      headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": key },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const body = await response.text();
      console.error(`Market feed failed [${response.status}]: ${body}`);
      throw new Error(`Market feed failed [${response.status}]: ${body}`);
    }
    return response.json();
  });