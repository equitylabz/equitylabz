import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { validHealthReflection, portfolioHealthEvents } from "./portfolio-health";
import { isPortfolioFeed } from "./portfolio";
import { isWatchlistFeed, type WatchlistFeed } from "./watchlist-feed";
import { closeDateKey } from "./portfolio-closes";
import { parseWorkspace } from "./classroom-workspace";
import { initialDemo } from "./demo-engine";
const reflection = z
  .object({
    observation: z.string(),
    evidence: z.string(),
    thesis: z.string(),
    response: z.string(),
    review_trigger: z.string(),
  })
  .refine(validHealthReflection, "Complete each reflection field");
const eventSchema = z.object({
  id: z.string(),
  closeDate: z.string(),
  title: z.string(),
  detail: z.string(),
  source: z.enum(["live", "cached", "sample"]),
  kind: z.enum(["movement", "news", "review"]),
  code: z.string().optional(),
  change: z.number().optional(),
  impact: z.number().optional(),
  headline: z.string().optional(),
  url: z.string().optional(),
  published: z.string().optional(),
});
export const submitHealthReflection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ event: eventSchema, reflection }))
  .handler(async ({ data, context }) => {
    if (data.event.source === "sample") throw new Error("Sample reviews do not earn account XP");
    const { fetchHealthFeed } = await import("./portfolio-health.server");
    let feed: unknown;
    try {
      feed = await fetchHealthFeed("portfolio");
    } catch {
      /* The recorded-close path below can still validate a cached review. */
    }
    if (isPortfolioFeed(feed) && closeDateKey(feed.closeDate) === data.event.closeDate) {
      const { data: workspace, error: workspaceError } = await context.supabase
        .from("classroom_workspaces")
        .select("state")
        .eq("user_id", context.userId)
        .maybeSingle();
      if (workspaceError) throw new Error("Your account workspace is temporarily unavailable");
      const state = parseWorkspace(workspace?.state)?.state ?? initialDemo();
      let news: WatchlistFeed = { closeDate: feed.closeDate, index: feed.index, items: {} };
      try {
        const raw = await fetchHealthFeed("watchlist");
        if (isWatchlistFeed(raw)) news = raw;
      } catch {
        /* Price observations do not depend on news coverage. */
      }
      const event = portfolioHealthEvents(state, feed, "live", news, "live").find(
        (item) => item.id === data.event.id,
      );
      if (!event) throw new Error("This event has changed. Reopen your latest portfolio alert");
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: result, error } = await supabaseAdmin.rpc(
        "submit_verified_portfolio_health_check",
        {
          _user_id: context.userId,
          _close_date: event.closeDate,
          _event: { ...event },
          _observation: data.reflection.observation,
          _evidence: data.reflection.evidence,
          _thesis: data.reflection.thesis,
          _response: data.reflection.response,
          _review_trigger: data.reflection.review_trigger,
        },
      );
      if (error) throw new Error("Your reflection could not be saved");
      return result;
    }
    const { data: result, error } = await context.supabase.rpc("submit_portfolio_health_check", {
      _close_date: data.event.closeDate,
      _event: { ...data.event },
      _observation: data.reflection.observation,
      _evidence: data.reflection.evidence,
      _thesis: data.reflection.thesis,
      _response: data.reflection.response,
      _review_trigger: data.reflection.review_trigger,
    });
    if (error)
      throw new Error("This close cannot be verified yet. Reopen your latest alert and retry");
    return result;
  });
