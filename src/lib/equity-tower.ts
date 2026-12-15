/**
 * Equity Tower: seven floors. Promotion needs the XP threshold AND every gate on the floor.
 * Pure logic — callers build TowerEvidence from account-saved records only.
 */
export type FloorId = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Floor = { id: FloorId; name: string; minXp: number; nickname?: string };

export const FLOORS: Floor[] = [
  { id: 1, name: "Junior Cadet", minXp: 0, nickname: "Lobby" },
  { id: 2, name: "Teller", minXp: 150 },
  { id: 3, name: "Banker", minXp: 350 },
  { id: 4, name: "Analyst", minXp: 650 },
  { id: 5, name: "Investor", minXp: 1000 },
  { id: 6, name: "Wealth Planner", minXp: 1400 },
  { id: 7, name: "Portfolio Manager", minXp: 1850, nickname: "Penthouse" },
];
export const RADAR_FLOOR: FloorId = 4;

/** One-time launch mapping from the retired four-level ladder. */
export const GRANDFATHER_MAP: Record<string, FloorId> = {
  Foundation: 1,
  Analyst: 4,
  "Portfolio Strategist": 5,
  Scholar: 6,
};
export function grandfatheredFloor(oldXp: number): FloorId {
  return oldXp >= 1000 ? 6 : oldXp >= 600 ? 5 : oldXp >= 250 ? 4 : 1;
}

export type HoldingEvidence = { code: string; sector: string; core: boolean; etf: boolean; percent: number };
export type TowerEvidence = {
  /** Only "account" evidence can satisfy a gate. Sample/cohort/leaderboard data never counts. */
  source: "account" | "sample";
  xp: number;
  awardKeys: string[];
  watchlist: string[];
  watchlistReasons: number;
  comparisons: number;
  ordersWithThesis: number;
  holdings: HoldingEvidence[];
  pulseDays: string[];
  priceMoveExplanations: number;
  weeklyReviews: number;
  balancedCloses: number;
  recordedCloses: number;
  defenseSubmitted: boolean;
  latestTotalProfit: number | null;
  startingFloor?: { floor: FloorId; radarKept: boolean } | undefined;
  overrides?: { kind: "gate" | "radar" | "competition"; gateKey?: string | null }[];
};

export type Gate = { key: string; label: string; met: (e: TowerEvidence) => boolean };

const lesson = (e: TowerEvidence, n: number) => e.awardKeys.includes(`lesson:${n}`);
const guidedThesis = (e: TowerEvidence) => e.awardKeys.some((k) => /^activity:v2:\d+:thesis$/.test(k));
const maxCompany = (e: TowerEvidence) => Math.max(0, ...e.holdings.filter((h) => !h.etf).map((h) => h.percent));
const corePercent = (e: TowerEvidence) => e.holdings.filter((h) => h.core).reduce((s, h) => s + h.percent, 0);
const sectors = (e: TowerEvidence) => new Set(e.holdings.map((h) => h.sector)).size;
const capOk = (e: TowerEvidence) => e.holdings.length > 0 && maxCompany(e) <= 20 + 1e-6;
/** Smallest core ETF share that counts as "established" toward the 40% target. */
export const CORE_ESTABLISHED_PERCENT = 10;

/** Gates needed to ENTER each floor (index = floor id). */
export const GATES: Record<FloorId, Gate[]> = {
  1: [],
  2: [
    { key: "watch-reasons", label: "Add 3 Watchlist companies, each with a reason", met: (e) => e.watchlistReasons >= 3 },
    { key: "module-1", label: "Finish Module 1 and pass its check", met: (e) => lesson(e, 1) },
  ],
  3: [
    { key: "module-2", label: "Finish Module 2 (core and satellite, ETFs)", met: (e) => lesson(e, 2) },
    { key: "compare", label: "Compare 2 Watchlist companies", met: (e) => e.comparisons >= 1 },
    { key: "thesis-sentence", label: "Write a thesis sentence", met: (e) => guidedThesis(e) || e.ordersWithThesis >= 1 },
  ],
  4: [
    { key: "first-order", label: "Place your first practice order with a thesis", met: (e) => e.ordersWithThesis >= 1 },
    { key: "modules-3-4", label: "Finish Modules 3 and 4", met: (e) => lesson(e, 3) && lesson(e, 4) },
    { key: "pulse-3", label: "Read the Pulse on 3 different days", met: (e) => new Set(e.pulseDays).size >= 3 },
  ],
  5: [
    { key: "spread", label: "Hold 4+ investments across 3+ sectors", met: (e) => e.holdings.length >= 4 && sectors(e) >= 3 },
    { key: "cap-20", label: "Keep every company at 20% or less", met: capOk },
    { key: "core-started", label: "Start your core ETF toward the 40% target", met: (e) => corePercent(e) >= CORE_ESTABLISHED_PERCENT },
    { key: "modules-5-6", label: "Finish Modules 5 and 6", met: (e) => lesson(e, 5) && lesson(e, 6) },
    { key: "explain-move", label: "Explain one price move", met: (e) => e.priceMoveExplanations >= 1 },
  ],
  6: [
    { key: "guardrails", label: "Meet both rules: 40%+ core ETF and the 20% cap", met: (e) => capOk(e) && corePercent(e) >= 40 },
    { key: "modules-7-8", label: "Finish Modules 7 and 8", met: (e) => lesson(e, 7) && lesson(e, 8) },
    { key: "weekly-reviews", label: "Do 2 weekly reviews with a thesis update", met: (e) => e.weeklyReviews >= 2 },
  ],
  7: [
    { key: "modules-9-10", label: "Finish Modules 9 and 10", met: (e) => lesson(e, 9) && lesson(e, 10) },
    { key: "sustained", label: "Keep a balanced portfolio for 10 closes", met: (e) => capOk(e) && corePercent(e) >= 40 && e.balancedCloses >= 10 },
    { key: "balanced-mastery", label: "Submit your portfolio defense", met: (e) => e.defenseSubmitted },
  ],
};

export type TowerStatus = {
  floor: Floor;
  next: Floor | null;
  xp: number;
  xpToNext: number;
  done: string[];
  stillNeeded: string[];
  radarUnlocked: boolean;
  competitionUnlocked: boolean;
};

function gateMet(e: TowerEvidence, g: Gate) {
  if (e.source !== "account") return false;
  if (e.overrides?.some((o) => o.kind === "gate" && o.gateKey === g.key)) return true;
  return g.met(e);
}

export function towerStatus(e: TowerEvidence): TowerStatus {
  const account = e.source === "account";
  const xp = account ? Math.max(0, e.xp) : 0;
  let reached: FloorId = account && e.startingFloor ? e.startingFloor.floor : 1;
  for (const f of FLOORS) {
    if (f.id <= reached) continue;
    if (f.id !== reached + 1) break;
    if (xp >= f.minXp && GATES[f.id].every((g) => gateMet(e, g))) reached = f.id;
    else break;
  }
  const floor = FLOORS[reached - 1]!;
  const next = FLOORS[reached] ?? null;
  const gates = next ? GATES[next.id] : [];
  return {
    floor,
    next,
    xp,
    xpToNext: next ? Math.max(0, next.minXp - xp) : 0,
    done: gates.filter((g) => gateMet(e, g)).map((g) => g.label),
    stillNeeded: gates.filter((g) => !gateMet(e, g)).map((g) => g.label),
    radarUnlocked:
      reached >= RADAR_FLOOR ||
      (account && (e.startingFloor?.radarKept === true || !!e.overrides?.some((o) => o.kind === "radar"))),
    competitionUnlocked: account && !!e.overrides?.some((o) => o.kind === "competition"),
  };
}

export type Badge = { key: string; name: string; earned: boolean };
/** Recognition only: badges never change a floor. Positive Return is the only performance badge. */
export function towerBadges(e: TowerEvidence): Badge[] {
  const ok = e.source === "account";
  const list: [string, string, boolean][] = [
    ["first-watch", "First Watch", e.watchlist.length >= 1],
    ["reasoned-watcher", "Reasoned Watcher", e.watchlistReasons >= 3],
    ["first-trade", "First Trade", e.ordersWithThesis >= 1],
    ["diversified", "Diversified", sectors(e) >= 3],
    ["core-etf", "Core ETF Established", corePercent(e) >= 40],
    ["cap-keeper", "Cap Keeper", capOk(e) && e.recordedCloses >= 10],
    ["explained-move", "Explained a Move", e.priceMoveExplanations >= 1],
    ["pulse-regular", "Pulse Regular", new Set(e.pulseDays).size >= 5],
    ["steady-hand", "Steady Hand", e.balancedCloses >= 5],
    ["positive-return", "Positive Return", (e.latestTotalProfit ?? 0) > 0],
  ];
  return list.map(([key, name, earned]) => ({ key, name, earned: ok && earned }));
}
