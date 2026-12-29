import { demoXp, type DemoState } from "./demo-engine";
import { towerStatus, type TowerEvidence } from "./equity-tower";
import { moduleCompleted } from "./module-progress";

/** Session-only preview: progress never becomes school evidence or bypasses showcase locks. */
export function guestTower(state: DemoState) {
  const xp = demoXp(state);
  const evidence: TowerEvidence = {
    source: "sample", xp, awardKeys: [], watchlist: state.watchlist,
    watchlistReasons: 0, comparisons: 0, ordersWithThesis: 0, holdings: [], pulseDays: [],
    priceMoveExplanations: 0, weeklyReviews: 0, balancedCloses: 0, recordedCloses: 0,
    defenseSubmitted: false, latestTotalProfit: null,
  };
  const status = { ...towerStatus(evidence), xp, xpToNext: Math.max(0, 30 - xp) };
  const completed = moduleCompleted(state, 1);
  const next = state.watchlist.length < 3
    ? { title: state.watchlist.length ? "Add 3 companies you know to your Watchlist" : "Pick a company you know", panel: "watchlist" as const }
    : !completed ? { title: "Explore Module 1 and pass its quiz", panel: "lessons" as const }
    : { title: "Module 1 complete — sign in to continue your journey", panel: null };
  return { evidence, status, next };
}
