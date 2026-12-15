import type { FloorId, TowerEvidence, HoldingEvidence } from "./equity-tower";
import { GATES } from "./equity-tower";
import type { DemoState } from "./demo-engine";
import { INSTRUMENTS, quote } from "./demo-market";
import { isCoreEtf } from "./watchlist-data";

export type StepLink = "/watchlist" | "/equityed" | "/portfolio" | "/dashboard";
export type TowerTarget = "stage0" | "pulse" | "compare" | "explain" | "review";
export type TowerStep = { title: string; minutes: number; xp: number; to: StepLink; module?: number; target?: TowerTarget };

/** Gates with no student screen yet; compare, explain-move and weekly-reviews now have their own screens on Get Started. */
const CLASSROOM_ONLY_GATES = new Set<string>();
export const gateOpensInClass = (key: string) => CLASSROOM_ONLY_GATES.has(key);

export const WATCHLIST_REASON_MIN = 8;
export function watchlistReasonOk(reason: string) {
  const clean = reason.trim();
  return clean.length >= WATCHLIST_REASON_MIN && clean.includes(" ") && reason.length <= 2000;
}

/** Plain-English action for each gate: verb + outcome, time estimate, XP it can earn and where it happens. */
export const GATE_STEPS: Record<string, TowerStep> = {
  "watch-reasons": { title: "Add 3 companies you know, each with a reason", minutes: 2, xp: 30, to: "/dashboard", target: "stage0" },
  "module-1": { title: "Finish Module 1 and pass its check", minutes: 15, xp: 100, to: "/equityed", module: 1 },
  "module-2": { title: "Finish Module 2 on core and satellite investing", minutes: 15, xp: 100, to: "/equityed", module: 2 },
  compare: { title: "Compare 2 companies on your Watchlist", minutes: 5, xp: 0, to: "/dashboard", target: "compare" },
  "thesis-sentence": { title: "Write one thesis sentence", minutes: 5, xp: 25, to: "/equityed", module: 1 },
  "first-order": { title: "Place your first practice order with a thesis", minutes: 5, xp: 30, to: "/portfolio" },
  "modules-3-4": { title: "Finish Modules 3 and 4", minutes: 30, xp: 200, to: "/equityed", module: 3 },
  "pulse-3": { title: "Read the Market Pulse on 3 different days", minutes: 3, xp: 15, to: "/dashboard", target: "pulse" },
  spread: { title: "Hold 4 investments across 3 sectors", minutes: 10, xp: 0, to: "/portfolio" },
  "cap-20": { title: "Keep every company at 20% or less", minutes: 5, xp: 0, to: "/portfolio" },
  "core-started": { title: "Start your core ETF toward 40%", minutes: 5, xp: 0, to: "/portfolio" },
  "modules-5-6": { title: "Finish Modules 5 and 6", minutes: 30, xp: 200, to: "/equityed", module: 5 },
  "explain-move": { title: "Explain one price move in your own words", minutes: 5, xp: 25, to: "/dashboard", target: "explain" },
  guardrails: { title: "Reach 40% core ETF while keeping the 20% cap", minutes: 10, xp: 0, to: "/portfolio" },
  "modules-7-8": { title: "Finish Modules 7 and 8", minutes: 30, xp: 200, to: "/equityed", module: 7 },
  "weekly-reviews": { title: "Do 2 weekly reviews with a thesis update", minutes: 10, xp: 50, to: "/dashboard", target: "review" },
  "modules-9-10": { title: "Finish Modules 9 and 10", minutes: 30, xp: 200, to: "/equityed", module: 9 },
  sustained: { title: "Keep a balanced portfolio for 10 closes", minutes: 5, xp: 250, to: "/portfolio" },
  "balanced-mastery": { title: "Submit your portfolio defense", minutes: 20, xp: 150, to: "/portfolio" },
};

export type GateRow = { key: string; label: string; done: boolean; progress: string; step: TowerStep };

const lessonCount = (e: TowerEvidence, modules: number[]) => modules.filter((n) => e.awardKeys.includes(`lesson:${n}`)).length;
const corePercent = (e: TowerEvidence) => e.holdings.filter((h) => h.core).reduce((sum, h) => sum + h.percent, 0);
const largestCompany = (e: TowerEvidence) => Math.max(0, ...e.holdings.filter((h) => !h.etf).map((h) => h.percent));

/** Real saved progress for a gate, always shown as now versus the evidence needed. */
export function gateProgress(key: string, e: TowerEvidence): string {
  if (e.source !== "account") return "Sample preview — no task is ticked";
  if (e.overrides?.some((o) => o.kind === "gate" && o.gateKey === key)) return "Approved by your teacher";
  const thesis = e.awardKeys.some((k) => /^activity:v2:\d+:thesis$/.test(k)) || e.ordersWithThesis >= 1;
  const largest = largestCompany(e);
  const core = corePercent(e);
  const sectors = new Set(e.holdings.map((h) => h.sector)).size;
  switch (key) {
    case "watch-reasons": return `${Math.min(3, e.watchlistReasons)} of 3 companies with reasons`;
    case "module-1": return `${lessonCount(e, [1])} of 1 module check passed`;
    case "module-2": return `${lessonCount(e, [2])} of 1 module check passed`;
    case "compare": return `${Math.min(1, e.comparisons)} of 1 comparison saved`;
    case "thesis-sentence": return `${thesis ? 1 : 0} of 1 thesis sentence saved`;
    case "first-order": return `${Math.min(1, e.ordersWithThesis)} of 1 order with a thesis`;
    case "modules-3-4": return `${lessonCount(e, [3, 4])} of 2 module checks passed`;
    case "pulse-3": return `${Math.min(3, new Set(e.pulseDays).size)} of 3 Pulse days`;
    case "spread": return `${e.holdings.length} of 4 investments · ${sectors} of 3 sectors`;
    case "cap-20": return e.holdings.length ? `Largest company ${largest.toFixed(1)}% · limit 20%` : "No holdings yet · limit 20%";
    case "core-started": return `${core.toFixed(1)}% core ETF · 10% needed to start`;
    case "modules-5-6": return `${lessonCount(e, [5, 6])} of 2 module checks passed`;
    case "explain-move": return `${Math.min(1, e.priceMoveExplanations)} of 1 explanation saved`;
    case "guardrails": return `${core.toFixed(1)}% core ETF · largest company ${largest.toFixed(1)}%`;
    case "modules-7-8": return `${lessonCount(e, [7, 8])} of 2 module checks passed`;
    case "weekly-reviews": return `${Math.min(2, e.weeklyReviews)} of 2 weekly reviews`;
    case "modules-9-10": return `${lessonCount(e, [9, 10])} of 2 module checks passed`;
    case "sustained": return `${Math.min(10, e.balancedCloses)} of 10 balanced closes · ${core.toFixed(1)}% core ETF`;
    case "balanced-mastery": return e.defenseSubmitted ? "Portfolio defense submitted" : "No portfolio defense submitted yet";
    default: return "Saved evidence required";
  }
}

/** The floor's gates with Done / Still needed and real current progress. Sample evidence never ticks a box. */
export function gateRows(floor: FloorId, e: TowerEvidence): GateRow[] {
  return GATES[floor].map((g) => ({
    key: g.key,
    label: g.label,
    done: e.source === "account" && (e.overrides?.some((o) => o.kind === "gate" && o.gateKey === g.key) || g.met(e)),
    progress: gateProgress(g.key, e),
    step: GATE_STEPS[g.key]!,
  }));
}

/** Single next action: the first still-needed gate on the next floor; Stage 0 asks for one familiar company first. */
export function nextStep(next: FloorId | null, e: TowerEvidence, xpToNext: number): TowerStep | null {
  if (!next) return null;
  const rows = gateRows(next, e);
  const first = rows.find((r) => !r.done && !gateOpensInClass(r.key));
  if (rows.some((r) => r.key === "watch-reasons" && !r.done) && e.watchlistReasons === 0)
    return { title: "Pick a company you know", minutes: 2, xp: 10, to: "/dashboard", target: "stage0" };
  if (first) return first.step;
  if (xpToNext > 0) return { title: `Earn ${xpToNext} more XP in the next module`, minutes: 15, xp: 100, to: "/equityed" };
  return null;
}

export type AccountRecords = {
  xp: number;
  awardKeys: string[];
  watchlistReasons: number;
  comparisons: number;
  priceMoveExplanations: number;
  weeklyReviews: number;
  recordedCloses: number;
  latestTotalProfit: number | null;
  defenseSubmitted: boolean;
  startingFloor?: { floor: FloorId; radarKept: boolean } | undefined;
  overrides: { kind: "gate" | "radar" | "competition"; gateKey?: string | null }[];
};

export function holdingEvidence(state: DemoState): HoldingEvidence[] {
  const values = Object.entries(state.holdings)
    .filter(([, q]) => q > 0)
    .map(([code, q]) => ({ code, value: q * (quote(code, state.day)?.price ?? 0) }));
  const total = state.cash + values.reduce((s, v) => s + v.value, 0);
  return values.map(({ code, value }) => {
    const i = INSTRUMENTS.find((x) => x.code === code);
    return { code, sector: i?.sector ?? "Other", etf: !!i?.etf, core: isCoreEtf(code), percent: total ? (value / total) * 100 : 0 };
  });
}

/** Builds evidence from account records plus the account-synced workspace. */
export function buildEvidence(r: AccountRecords, state: DemoState): TowerEvidence {
  return {
    source: "account",
    xp: r.xp,
    awardKeys: r.awardKeys,
    watchlist: state.watchlist,
    watchlistReasons: r.watchlistReasons,
    comparisons: r.comparisons,
    ordersWithThesis: state.orders.filter((o) => o.thesis.trim().length > 0 && o.status !== "cancelled").length,
    holdings: holdingEvidence(state),
    pulseDays: state.pulseDays ?? [],
    priceMoveExplanations: r.priceMoveExplanations,
    weeklyReviews: r.weeklyReviews,
    balancedCloses: r.awardKeys.filter((k) => k.startsWith("balanced:")).length,
    recordedCloses: r.recordedCloses,
    defenseSubmitted: r.defenseSubmitted,
    latestTotalProfit: r.latestTotalProfit,
    startingFloor: r.startingFloor,
    overrides: r.overrides,
  };
}

/** Familiar companies offered to a new Junior Cadet. */
export const STARTER_COMPANIES: { code: string; line: string }[] = [
  { code: "CBA", line: "Australia's biggest bank — many families bank here." },
  { code: "WOW", line: "Woolworths supermarkets, where lots of people shop weekly." },
  { code: "BHP", line: "Digs up iron ore and copper used around the world." },
  { code: "JBH", line: "JB Hi-Fi sells phones, games and electronics." },
  { code: "QAN", line: "Qantas flies people around Australia and overseas." },
  { code: "WES", line: "Owns Bunnings, Kmart and Officeworks." },
];

/** Get Started stage for a floor: 0 Junior Cadet, 1 Teller/Banker, 2 Analyst/Investor, 3 Wealth Planner/Portfolio Manager. */
export type TowerStage = 0 | 1 | 2 | 3;
export function towerStage(floor: FloorId): TowerStage {
  return floor <= 1 ? 0 : floor <= 3 ? 1 : floor <= 5 ? 2 : 3;
}

export const CORE_TARGET_PERCENT = 40;
export const HOLDING_CAP_PERCENT = 20;

/** Guardrail meter: core ETF share, largest single company, holdings and sectors, each with its target. */
export function guardrailCheck(holdings: HoldingEvidence[]) {
  const core = holdings.filter((h) => h.core).reduce((s, h) => s + h.percent, 0);
  const companies = holdings.filter((h) => !h.etf);
  const largest = companies.reduce<HoldingEvidence | null>((m, h) => (!m || h.percent > m.percent ? h : m), null);
  const sectors = new Set(holdings.map((h) => h.sector)).size;
  return {
    core: { percent: core, ok: core >= CORE_TARGET_PERCENT },
    largest: { code: largest?.code ?? null, percent: largest?.percent ?? 0, ok: (largest?.percent ?? 0) <= HOLDING_CAP_PERCENT },
    holdings: { count: holdings.length, ok: holdings.length >= 4 },
    sectors: { count: sectors, ok: sectors >= 3 },
  };
}

/** Sentence starters for explaining a price move, by scope. */
export const MOVE_STARTERS: Record<"company" | "sector" | "market", string[]> = {
  company: ["The price moved because the company ", "I think this was about the company because "],
  sector: ["Other companies in the same sector also ", "This looks like a sector move because "],
  market: ["The whole market moved, so ", "This was probably a market move because "],
};
