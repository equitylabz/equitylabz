import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { advanceCloseWithPrices } from "@/lib/demo-engine";
import { parseWorkspace } from "@/lib/classroom-workspace";
import { FEED_WEBHOOK_BASE } from "@/lib/market-feed-endpoint";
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

type FeedItem = { price?: unknown };
type FeedPayload = { closeDate?: unknown; items?: Record<string, FeedItem> };

export const Route = createFileRoute("/api/public/close-simulation")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const lovableKey = process.env["LOVABLE_API_KEY"];
        const n8nKey = process.env["N8N_API_KEY"];
        if (!lovableKey || !n8nKey) {
          return Response.json({ error: "The market feed connection is unavailable." }, { status: 503 });
        }

        let feed: FeedPayload;
        try {
          const response = await fetch(`${FEED_WEBHOOK_BASE}watchlist`, {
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
          feed = (await response.json()) as FeedPayload;
        } catch (error) {
          console.error("Nightly close feed request failed:", error);
          return Response.json({ error: "The saved market feed is unavailable." }, { status: 502 });
        }

        const closeDate = typeof feed.closeDate === "string" ? feed.closeDate.trim() : "";
        const items = feed.items && typeof feed.items === "object" ? feed.items : {};
        const prices: Record<string, number | undefined> = {};
        for (const [code, item] of Object.entries(items)) {
          const price = item?.price;
          if (typeof price === "number" && Number.isFinite(price) && price > 0) prices[code] = price;
        }
        if (!closeDate || Object.keys(prices).length === 0) {
          return Response.json({ error: "The saved market feed carries no closing prices." }, { status: 502 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: rows, error: readError } = await supabaseAdmin
          .from("classroom_workspaces")
          .select("user_id, state, updated_at");
        if (readError) {
          console.error(`Nightly close read failed: ${readError.message}`);
          return Response.json({ error: "Classroom workspaces could not be read." }, { status: 500 });
        }

        const now = new Date();
        const writes: { user_id: string; state: NonNullable<Json>; updated_at: string }[] = [];
        let filled = 0;
        let rejected = 0;
        let alreadyApplied = 0;
        let deferred = 0;
        let unreadable = 0;
        let noQueuedOrders = 0;

        for (const row of rows ?? []) {
          const parsed = parseWorkspace(row.state);
          if (!parsed) {
            unreadable += 1;
            continue;
          }
          const { state } = parsed;
          if (!state.orders.some((order) => order.status === "pending")) {
            noQueuedOrders += 1;
            continue;
          }
          const touched = Date.parse(String(row.updated_at ?? ""));
          if (Number.isFinite(touched) && now.getTime() - touched < ACTIVE_WINDOW_MS) {
            deferred += 1;
            continue;
          }
          const next = advanceCloseWithPrices(state, prices, closeDate);
          if (next === state) {
            alreadyApplied += 1;
            continue;
          }
          for (const order of next.orders) {
            if (order.status === "filled") filled += 1;
            if (order.status === "rejected") rejected += 1;
          }
          writes.push({
            user_id: row.user_id,
            state: { ...next, education: parsed.education } as NonNullable<Json>,
            updated_at: now.toISOString(),
          });
        }

        if (writes.length > 0) {
          const { error: writeError } = await supabaseAdmin
            .from("classroom_workspaces")
            .upsert(writes, { onConflict: "user_id" });
          if (writeError) {
            console.error(`Nightly close write failed: ${writeError.message}`);
            return Response.json({ error: "Classroom workspaces could not be saved." }, { status: 500 });
          }
        }

        return Response.json({
          closeDate,
          priced: Object.keys(prices).length,
          workspaces: rows?.length ?? 0,
          applied: writes.length,
          filled,
          rejected,
          alreadyApplied,
          deferred,
          unreadable,
          noQueuedOrders,
        });
      },
    },
  },
});
