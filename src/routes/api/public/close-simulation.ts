import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { continueAfterResponse } from "@/lib/background.server";
import { advanceCloseWithPrices } from "@/lib/demo-engine";
import { parseWorkspace } from "@/lib/classroom-workspace";
import { FEED_WEBHOOK_BASE } from "@/lib/market-feed-endpoint";
import { isWatchlistFeed } from "@/lib/watchlist-feed";
import { isPortfolioFeed } from "@/lib/portfolio";
import { closeDateKey, portfolioCloseSnapshot } from "@/lib/portfolio-closes";
import type { Json } from "@/integrations/supabase/types";

/**
 * Nightly auto-close.
 *
 * A managed schedule calls this route after the 5:30pm market run. It fills every
 * student's queued orders at the closing price the feed just saved, using the same
 * cash, thesis, quadrant and 20% single-company checks as the manual
 * "Advance to next close" button. Calling it twice for the same session is safe:
 * each workspace remembers the session it already applied.
 */

// A workspace touched this recently is treated as a student still working, so the
// close is left for the next run instead of overwriting unsaved local work.
const ACTIVE_WINDOW_MS = 10 * 60 * 1000;

export const Route = createFileRoute("/api/public/close-simulation")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const body: unknown = await request.json().catch(() => null);
        const requestBody = z.object({ kind: z.enum(["nightly-close", "radar-history"]) }).safeParse(body);
        if (!requestBody.success) {
          return Response.json({ error: "Invalid close request." }, { status: 400 });
        }

        const lovableKey = process.env["LOVABLE_API_KEY"];
        const n8nKey = process.env["N8N_API_KEY"];
        if (!lovableKey || !n8nKey) {
          return Response.json({ error: "The market feed connection is unavailable." }, { status: 503 });
        }

        const run = async (): Promise<Response> => {
        let rawFeed: unknown;
        try {
          const response = await fetch(`${FEED_WEBHOOK_BASE}portfolio`, {
            headers: {
              Authorization: `Bearer ${lovableKey}`,
              "X-Connection-Api-Key": n8nKey,
            },
            signal: AbortSignal.timeout(12000),
          });
          if (!response.ok) {
            const body = await response.text();
            console.error(`Nightly close feed failed [${response.status}]: ${body}`);
            return Response.json({ error: "The saved market feed is unavailable." }, { status: 502 });
          }
          rawFeed = await response.json();
        } catch (error) {
          console.error("Nightly close feed request failed:", error);
          return Response.json({ error: "The saved market feed is unavailable." }, { status: 502 });
        }

        if (!isPortfolioFeed(rawFeed) || !closeDateKey(rawFeed.closeDate)) {
          return Response.json({ error: "The saved market feed carries no valid closing prices." }, { status: 502 });
        }
        const feed = rawFeed;
        const closeDate = feed.closeDate;
        const prices = Object.fromEntries(Object.entries(feed.quotes)
          .filter(([, item]) => item.price > 0).map(([code, item]) => [code, item.price]));
        const closeKey = closeDateKey(closeDate)!;
        const today = new Date(Date.now() + 10 * 3600000).toISOString().slice(0, 10);
        // Never fill a newly queued order against yesterday's saved feed.
        const freshClose = closeKey === today;
        if (!freshClose) {
          return Response.json({ closeDate, freshClose: false, applied: 0, recorded: 0,
            reason: "Waiting for today's closing feed; older prices are not recorded as a new close." });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        let historyRetained = 0;
        let historyIssue: string | null = null;
        try {
          const response = await fetch(`${FEED_WEBHOOK_BASE}watchlist`, {
            headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": n8nKey },
            signal: AbortSignal.timeout(12000),
          });
          if (!response.ok) {
            console.error(`Radar history feed failed [${response.status}]: ${await response.text()}`);
            throw new Error("The Radar history feed is unavailable");
          }
          const historyFeed: unknown = await response.json();
          if (!isWatchlistFeed(historyFeed) || closeDateKey(historyFeed.closeDate) !== closeKey)
            throw new Error("Radar history is waiting for the matching close");
          const { retainRadarHistory } = await import("@/lib/radar-history.server");
          historyRetained = await retainRadarHistory(historyFeed, supabaseAdmin);
        } catch (error) {
          console.error("Radar history retention failed:", error);
          historyIssue = "Historical market observations could not be retained this run.";
        }
        // A verified history-only check never touches student orders or workspaces.
        if (requestBody.data.kind === "radar-history")
          return Response.json({closeDate,historyRetained,historyIssue}, {status:historyIssue ? 502 : 200});
        const now = new Date();
        let filled = 0;
        let rejected = 0;
        let alreadyApplied = 0;
        let deferred = 0;
        let unreadable = 0;
        let noQueuedOrders = 0;
        let applied = 0;
        let recorded = 0;
        let uncovered = 0;
        let workspaces = 0;

        // Bounded pages avoid loading every student's workspace into worker memory.
        for (let offset = 0; ; offset += 100) {
          const { data: rows, error: readError } = await supabaseAdmin
            .from("classroom_workspaces").select("user_id, state, updated_at")
            .order("user_id").range(offset, offset + 99);
          if (readError) return Response.json({ error: "Classroom workspaces could not be read." }, { status: 500 });
          for (const row of rows ?? []) {
            workspaces++;
            const parsed = parseWorkspace(row.state);
            if (!parsed) { unreadable++; continue; }
            const { state } = parsed;
            let next = state;
            const touched = Date.parse(row.updated_at);
            const pending = state.orders.filter(order => order.status === "pending");
            if (!pending.length) noQueuedOrders++;
            else if (!freshClose || (Number.isFinite(touched) && now.getTime() - touched < ACTIVE_WINDOW_MS)) deferred++;
            else {
              next = advanceCloseWithPrices(state, prices, closeDate);
              if (next === state) alreadyApplied++;
              else {
                // Compare-and-set: a student change made since the read must win.
                const { data: saved, error } = await supabaseAdmin.from("classroom_workspaces")
                  .update({ state: { ...next, education: parsed.education } as NonNullable<Json>, updated_at: now.toISOString() })
                  .eq("user_id", row.user_id).eq("updated_at", row.updated_at).select("user_id");
                if (error) return Response.json({ error: "Classroom workspace could not be saved." }, { status: 500 });
                if (!saved?.length) { deferred++; continue; }
                applied++;
                const ids = new Set(pending.map(order => order.id));
                filled += next.orders.filter(order => ids.has(order.id) && order.status === "filled").length;
                rejected += next.orders.filter(order => ids.has(order.id) && order.status === "rejected").length;
              }
            }
            // Valuation is independent of order fills, activity and simulated day.
            const { data: previous, error: historyError } = await supabaseAdmin.from("portfolio_daily_closes")
              .select("equity").eq("user_id", row.user_id).lt("close_date", closeKey)
              .order("close_date", { ascending: false }).limit(1).maybeSingle();
            if (historyError) return Response.json({ error: "Closing history could not be read." }, { status: 500 });
            const snapshot = portfolioCloseSnapshot(next, feed, previous?.equity);
            if (!snapshot) { uncovered++; continue; }
            const { data: inserted, error: closeError } = await supabaseAdmin.from("portfolio_daily_closes")
              .upsert({ user_id: row.user_id, ...snapshot, quotes: snapshot.quotes as NonNullable<Json> },
                { onConflict: "user_id,close_date", ignoreDuplicates: true }).select("user_id");
            if (closeError) return Response.json({ error: "Daily portfolio close could not be recorded." }, { status: 500 });
            recorded += inserted?.length ?? 0;
          }
          if (!rows || rows.length < 100) break;
        }

        return Response.json({
          closeDate,
          historyRetained,
          historyIssue,
          priced: Object.keys(prices).length,
          workspaces,
          applied,
          recorded,
          uncovered,
          freshClose,
          filled,
          rejected,
          alreadyApplied,
          deferred,
          unreadable,
          noQueuedOrders,
        });
        };
        // The scheduler stops waiting after about 5 seconds and the host then cancels an unfinished
        // run, which left most trading days unrecorded. Answer first, then finish and log the outcome.
        const background = continueAfterResponse(async () => {
          const result = await run();
          console.log(`Nightly close [${result.status}]:`, await result.text());
        });
        return background ? Response.json({ accepted: true }, { status: 202 }) : run();
      },
    },
  },
});
