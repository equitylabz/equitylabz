import type { FloorId, TowerEvidence, HoldingEvidence } from "./equity-tower";
import { GATES, moduleAt, modulePassed } from "./equity-tower";
import type { DemoState } from "./demo-engine";
import { ACTIVITY_XP } from "./decks/learning-activities";
import { INSTRUMENTS, quote } from "./demo-market";
import { isCoreEtf } from "./watchlist-data";

export type StepLink = "/watchlist" | "/equityed" | "/portfolio" | "/dashboard";
export type TowerTarget = "stage0" | "compare" | "explain" | "review";
export type TowerStep = { title: string; minutes: number; xp: number; to: StepLink; module?: number; target?: TowerTarget };

export const WATCHLIST_REASON_MIN = 8;
/** Adding a company pays nothing; each written reason pays this once (first five companies). */
export const REASON_XP = 10;
/** A full module: the quiz plus its three in-module tasks. */
export const MODULE_XP = 100 + 3 * ACTIVITY_XP;
/** Reason XP still unearned among the three starter picks, so the same 30 XP is never promised twice. */
export const reasonXpLeft = (e: TowerEvidence) => REASON_XP * Math.max(0, 3 - e.watchlistReasons);
export function watchlistReasonOk(reason: string) {
  const clean = reason.trim();
  return clean.length >= WATCHLIST_REASON_MIN && clean.includes(" ") && reason.length <= 2000;
}

/** Plain-English action for each gate: verb + outcome, time estimate, XP it can earn and where it happens. */
export const GATE_STEPS: Record<string, TowerStep> = {
  ...Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => i + 1).map((position): [string, TowerStep] => [
      `module-${position}`,
      { title: `Finish Module ${position} and pass its quiz`, minutes: 20, xp: MODULE_XP, to: "/equityed", module: moduleAt(position)?.n ?? position },
    ]),
  ),
  "watch-3": { title: "Add 3 companies you know to your Watchlist", minutes: 2, xp: 0, to: "/dashboard", target: "stage0" },
  "watch-reasons": { title: "Give a reason for each of your 3 picks", minutes: 2, xp: 3 * REASON_XP, to: "/dashboard", target: "stage0" },
  "thesis-sentence": { title: "Write one thesis sentence", minutes: 5, xp: ACTIVITY_XP, to: "/equityed", module: 3 },
  "first-order": { title: "Place your first practice order with a thesis", minutes: 5, xp: 30, to: "/portfolio" },
  compare: { title: "Compare 2 companies on your Watchlist", minutes: 5, xp: 0, to: "/dashboard", target: "compare" },
  "hold-4": { title: "Hold 4 or more investments", minutes: 10, xp: 0, to: "/portfolio" },
  "core-40": { title: "Build your ETFs to 40%", minutes: 10, xp: 0, to: "/portfolio" },
  "cap-20": { title: "Keep every company at 20% or less", minutes: 5, xp: 0, to: "/portfolio" },
  "weekly-reviews": { title: "Do 2 weekly reviews with a thesis update", minutes: 10, xp: 50, to: "/dashboard", target: "review" },
  "explain-move": { title: "Explain one price move in your own words", minutes: 5, xp: 25, to: "/dashboard", target: "explain" },
  sustained: { title: "Keep a balanced portfolio for 10 closes", minutes: 5, xp: 250, to: "/portfolio" },
  "balanced-mastery": { title: "Submit your portfolio defense", minutes: 20, xp: 150, to: "/portfolio" },
};

export type GateRow = { key: string; label: string; done: boolean; progress: string; step: TowerStep };

const corePercent = (e: TowerEvidence) => e.holdings.filter((h) => h.etf).reduce((sum, h) => sum + h.percent, 0);
const largestCompany = (e: TowerEvidence) => Math.max(0, ...e.holdings.filter((h) => !h.etf).map((h) => h.percent));

/** Real saved progress for a gate, always shown as now versus the evidence needed. */
export function gateProgress(key: string, e: TowerEvidence): string {
  if (e.source !== "account") return "Sample preview — no task is ticked";
  if (e.overrides?.some((o) => o.kind === "gate" && o.gateKey === key)) return "Approved by your teacher";
  const thesis = e.awardKeys.some((k) => /^activity:v2:\d+:thesis$/.test(k)) || e.ordersWithThesis >= 1;
  const largest = largestCompany(e);
  const core = corePercent(e);
  const modulePosition = /^module-(\d+)$/.exec(key)?.[1];
  if (modulePosition) {
    const position = Number(modulePosition);
    const title = moduleAt(position)?.title ?? `Module ${position}`;
    return modulePassed(e, position) ? `${title} · completed, quiz passed` : `${title} · quiz not passed yet`;
  }
  switch (key) {
    case "watch-3": return `${Math.min(3, Math.max(e.watchlist.length, e.watchlistReasons))} of 3 companies added`;
    case "watch-reasons": return `${Math.min(3, e.watchlistReasons)} of 3 companies with reasons`;
    case "thesis-sentence": return `${thesis ? 1 : 0} of 1 thesis sentence saved`;
    case "first-order": return `${Math.min(1, e.ordersWithThesis)} of 1 order with a thesis`;
    case "compare": return `${Math.min(1, e.comparisons)} of 1 comparison saved`;
    case "hold-4": return `${e.holdings.length} of 4 investments`;
    case "core-40": return `${core.toFixed(1)}% in ETFs · 40% needed. Every ETF you hold counts.`;
    case "cap-20": return e.holdings.length ? `Largest company ${largest.toFixed(1)}% · limit 20%` : "No holdings yet · limit 20%";
    case "weekly-reviews": return `${Math.min(2, e.weeklyReviews)} of 2 weekly reviews`;
    case "explain-move": return `${Math.min(1, e.priceMoveExplanations)} of 1 explanation saved`;
    case "sustained": return `${Math.min(10, e.balancedCloses)} of 10 balanced closes · ${core.toFixed(1)}% in ETFs`;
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

/** Single next action: the first still-needed task on the student's floor; a brand-new student is asked for one familiar company. */
export function nextStep(next: FloorId | null, e: TowerEvidence, xpToNext: number): TowerStep | null {
  if (!next) return null;
  const rows = gateRows(next, e);
  const first = rows.find((r) => !r.done);
  if (first?.key === "watch-3" && e.watchlist.length === 0 && e.watchlistReasons === 0)
    return { title: "Pick a company you know", minutes: 2, xp: REASON_XP, to: "/dashboard", target: "stage0" };
  if (first?.key === "watch-3" || first?.key === "watch-reasons") return { ...first.step, xp: reasonXpLeft(e) };
  if (first) return first.step;
  if (xpToNext > 0 && next === 2) return { title: "Say why you picked each company", minutes: 2, xp: reasonXpLeft(e), to: "/dashboard", target: "stage0" };
  if (xpToNext > 0) return { title: `Earn ${xpToNext} more XP in the next module`, minutes: 15, xp: MODULE_XP, to: "/equityed" };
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
  const core = holdings.filter((h) => h.etf).reduce((s, h) => s + h.percent, 0);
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
