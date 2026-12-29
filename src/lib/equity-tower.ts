/**
 * Equity Tower: seven floors. Promotion needs the XP threshold AND every gate on the floor.
 * Pure logic — callers build TowerEvidence from account-saved records only.
 */
import { MODULES } from "./modules";

export type FloorId = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Floor = { id: FloorId; name: string; minXp: number; nickname?: string };

export const FLOORS: Floor[] = [
  { id: 1, name: "Junior Cadet", minXp: 0, nickname: "Lobby" },
  { id: 2, name: "Teller", minXp: 30 },
  { id: 3, name: "Banker", minXp: 350 },
  { id: 4, name: "Analyst", minXp: 650 },
  { id: 5, name: "Investor", minXp: 1000 },
  { id: 6, name: "Wealth Planner", minXp: 1400 },
  { id: 7, name: "Portfolio Manager", minXp: 1850, nickname: "Penthouse" },
];
export const RADAR_FLOOR: FloorId = 4;

/** Floor a given XP total would sit on by XP alone. For sample standings only: a real floor also needs its tasks (towerStatus). */
export function floorForXp(xp: number): Floor {
  return [...FLOORS].reverse().find((f) => xp >= f.minXp) ?? FLOORS[0]!;
}
/** Share (0–1) of the XP between the current floor and the next one; every XP bar uses this. */
export function floorProgress(xp: number, floor: Floor, next: Floor | null): number {
  return next ? Math.min(1, Math.max(0, (xp - floor.minXp) / Math.max(1, next.minXp - floor.minXp))) : 1;
}

/** One line for the XP still needed; once the XP is there, the floor's tasks are what remain (never a negative number). */
export function xpLine(xp: number, next: Floor | null): string {
  if (!next) return "Top floor";
  const left = next.minXp - Math.max(0, xp);
  return left > 0 ? `${left} XP to ${next.name}` : "XP reached · finish your tasks";
}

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

/** Module gates use the course number students see; the award key keeps the permanent module identity. */
export const moduleAt = (position: number) => MODULES.find((m) => m.position === position);
export const modulePassed = (e: TowerEvidence, position: number) => e.awardKeys.includes(`lesson:${moduleAt(position)?.n ?? position}`);
/** One task per module, so each is ticked off on its own. */
const moduleGate = (position: number): Gate => ({
  key: `module-${position}`,
  label: `Finish Module ${position} and pass its quiz`,
  met: (e) => modulePassed(e, position),
});
const guidedThesis = (e: TowerEvidence) => e.awardKeys.some((k) => /^activity:v2:\d+:thesis$/.test(k));
const maxCompany = (e: TowerEvidence) => Math.max(0, ...e.holdings.filter((h) => !h.etf).map((h) => h.percent));
const corePercent = (e: TowerEvidence) => e.holdings.filter((h) => h.etf).reduce((s, h) => s + h.percent, 0);
const sectors = (e: TowerEvidence) => new Set(e.holdings.map((h) => h.sector)).size;
const capOk = (e: TowerEvidence) => e.holdings.length > 0 && maxCompany(e) <= 20 + 1e-6;

/** Tasks done on floor N are the gates needed to ENTER floor N+1 (index = floor being entered). */
export const GATES: Record<FloorId, Gate[]> = {
  1: [],
  2: [{ key: "watch-3", label: "Add 3 companies you know to your Watchlist", met: (e) => e.watchlist.length >= 3 || e.watchlistReasons >= 3 }],
  3: [
    moduleGate(1),
    moduleGate(2),
    { key: "watch-reasons", label: "Give a reason for each of your 3 picks", met: (e) => e.watchlistReasons >= 3 },
  ],
  4: [
    { key: "thesis-sentence", label: "Write a thesis sentence", met: (e) => guidedThesis(e) || e.ordersWithThesis >= 1 },
    { key: "first-order", label: "Place your first practice order with a thesis", met: (e) => e.ordersWithThesis >= 1 },
    moduleGate(3),
    moduleGate(4),
  ],
  5: [
    { key: "compare", label: "Compare 2 Watchlist companies", met: (e) => e.comparisons >= 1 },
    moduleGate(5),
    moduleGate(6),
  ],
  6: [
    { key: "hold-4", label: "Hold 4 or more investments", met: (e) => e.holdings.length >= 4 },
    { key: "core-40", label: "Build your ETFs to 40% or more", met: (e) => corePercent(e) >= 40 },
    { key: "cap-20", label: "Keep every company at 20% or less", met: capOk },
    moduleGate(7),
    moduleGate(8),
  ],
  7: [
    { key: "weekly-reviews", label: "Do 2 weekly reviews with a thesis update", met: (e) => e.weeklyReviews >= 2 },
    { key: "explain-move", label: "Explain one price move", met: (e) => e.priceMoveExplanations >= 1 },
    moduleGate(9),
    moduleGate(10),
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
    ["core-etf", "ETF Base Established", corePercent(e) >= 40],
    ["cap-keeper", "Cap Keeper", capOk(e) && e.recordedCloses >= 10],
    ["explained-move", "Explained a Move", e.priceMoveExplanations >= 1],
    ["pulse-regular", "Pulse Regular", new Set(e.pulseDays).size >= 5],
    ["steady-hand", "Steady Hand", e.balancedCloses >= 5],
    ["positive-return", "Positive Return", (e.latestTotalProfit ?? 0) > 0],
  ];
  return list.map(([key, name, earned]) => ({ key, name, earned: ok && earned }));
}
