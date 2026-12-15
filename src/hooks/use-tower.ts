import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { useDemo } from "@/components/app/DemoProvider";
import { towerStatus, type FloorId } from "@/lib/equity-tower";
import { buildEvidence, type AccountRecords } from "@/lib/tower-steps";

export const towerRecordsQuery = (userId: string, xp: number) =>
  queryOptions({
    queryKey: ["tower", userId, xp],
    queryFn: async (): Promise<AccountRecords> => {
      const count = (t: "watchlist_reasons" | "company_comparisons" | "price_move_explanations" | "weekly_reviews" | "portfolio_daily_closes") =>
        supabase.from(t).select("*", { count: "exact", head: true }).eq("user_id", userId);
      const [awards, reasons, comps, moves, reviews, closes, latest, defense, start, overrides] = await Promise.all([
        supabase.from("xp_awards").select("award_key").eq("user_id", userId).limit(1000),
        count("watchlist_reasons"),
        count("company_comparisons"),
        count("price_move_explanations"),
        count("weekly_reviews"),
        count("portfolio_daily_closes"),
        supabase.from("portfolio_daily_closes").select("total_profit").eq("user_id", userId).order("close_date", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("portfolio_defenses").select("user_id").eq("user_id", userId).maybeSingle(),
        supabase.from("tower_starting_floors").select("floor, radar_kept").eq("user_id", userId).maybeSingle(),
        supabase.from("tower_overrides").select("kind, gate_key, student_id"),
      ]);
      const err = [awards, reasons, comps, moves, reviews, closes, latest, defense, start, overrides].find((r) => r.error)?.error;
      if (err) throw err;
      return {
        xp,
        awardKeys: (awards.data ?? []).map((a) => a.award_key),
        watchlistReasons: reasons.count ?? 0,
        comparisons: comps.count ?? 0,
        priceMoveExplanations: moves.count ?? 0,
        weeklyReviews: reviews.count ?? 0,
        recordedCloses: closes.count ?? 0,
        latestTotalProfit: latest.data?.total_profit ?? null,
        defenseSubmitted: !!defense.data,
        startingFloor: start.data ? { floor: start.data.floor as FloorId, radarKept: start.data.radar_kept } : undefined,
        overrides: (overrides.data ?? []).map((o) => ({ kind: o.kind as "gate" | "radar" | "competition", gateKey: o.gate_key })),
      };
    },
  });

/** Equity Tower status from account-saved evidence. Guests and role previews get no evidence. */
export function useTower() {
  const account = useAccount();
  const { state, guest } = useDemo();
  const q = useQuery({ ...towerRecordsQuery(account.userId, account.xp), enabled: !guest, placeholderData: keepPreviousData });
  const evidence = q.data && !guest ? buildEvidence(q.data, state) : null;
  const status = towerStatus(
    evidence ?? { ...buildEvidence({ xp: 0, awardKeys: [], watchlistReasons: 0, comparisons: 0, priceMoveExplanations: 0, weeklyReviews: 0, recordedCloses: 0, latestTotalProfit: null, defenseSubmitted: false, overrides: [] }, state), source: "sample" },
  );
  return { status, evidence, loading: q.isLoading, refetch: q.refetch };
}
