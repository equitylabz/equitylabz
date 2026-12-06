import type { DemoState } from "./demo-engine";
import { diversificationBreakdown } from "./classroom-learning";
import { pathwayProgress, type Cohort } from "./education-ecosystem";
import { equityHistory } from "./foundation";

export const COMPETITION_WEIGHTS = { riskReturn: 0.5, diversification: 0.3, mastery: 0.2 } as const;
export const PROPOSED_SCHOOL_PLACES = 3;
const bounded = (n: number) => Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
const hundredths = (n: number) => Math.round(n * 100) / 100;

/** Proposed teaching model, not an official state competition formula. Inputs use percent units. */
export function riskAdjustedReturn(portfolio: number[], benchmark: number[], maxCompanyPercent: number) {
  if (portfolio.length < 2 || portfolio.length !== benchmark.length ||
    [...portfolio, ...benchmark].some((v) => !Number.isFinite(v) || v <= 0)) return 0;
  const first = portfolio[0]; const last = portfolio.at(-1);
  const bFirst = benchmark[0]; const bLast = benchmark.at(-1);
  if (first === undefined || last === undefined || bFirst === undefined || bLast === undefined) return 0;
  const daily = portfolio.slice(1).map((value, i) => (value / (portfolio[i] ?? value) - 1) * 100);
  const mean = daily.reduce((sum, r) => sum + r, 0) / daily.length;
  const volatility = Math.sqrt(daily.reduce((sum, r) => sum + (r - mean) ** 2, 0) / daily.length) * Math.sqrt(252);
  const excess = ((last / first - 1) - (bLast / bFirst - 1)) * 100;
  const smooth = 50 + 50 * Math.tanh(excess / 10);
  const concentration = Number.isFinite(maxCompanyPercent) ? Math.max(1, maxCompanyPercent / 20) : Infinity;
  return hundredths(bounded(smooth / (1 + volatility / 25) / concentration));
}

export function balancedMasteryScore(riskReturn: number, diversification: number, mastery: number) {
  const components = {
    riskReturn: bounded(riskReturn) * COMPETITION_WEIGHTS.riskReturn,
    diversification: bounded(diversification) * COMPETITION_WEIGHTS.diversification,
    mastery: bounded(mastery) * COMPETITION_WEIGHTS.mastery,
  };
  return { total: hundredths(components.riskReturn + components.diversification + components.mastery), components };
}
export type EligibilityInput = { parentConsentVerified: boolean; corePercent: number; theses: number; mastery: number; capBreach?: boolean };
export function championshipGates(input: EligibilityInput) {
  const gates = [
    { key: "consent", label: "Verified guardian consent", met: input.parentConsentVerified === true },
    { key: "core", label: "At least 40% core ETFs", met: Number.isFinite(input.corePercent) && input.corePercent >= 40 },
    { key: "theses", label: "At least three Radar theses", met: Number.isInteger(input.theses) && input.theses >= 3 },
    { key: "mastery", label: "At least 75% course mastery", met: Number.isFinite(input.mastery) && input.mastery >= 75 },
    { key: "cap", label: "Within the 20% company cap", met: input.capBreach === false },
  ];
  return { eligible: gates.every((gate) => gate.met), gates };
}
export type Competitor = {
  id: string; handle: string; school: string; cohortId: string; region: string;
  riskReturn: number; diversification: number; mastery: number; xp: number;
  eligible: boolean; defenseSubmitted: boolean;
};
export const scoreFor = (s: Competitor) => balancedMasteryScore(s.riskReturn, s.diversification, s.mastery);
export function rankCompetitors(rows: Competitor[]) {
  return [...rows].sort((a, b) => scoreFor(b).total - scoreFor(a).total || b.diversification - a.diversification || a.id.localeCompare(b.id));
}
/** 0.01-point resolution; equal scores only win with higher diversification. */
export function pointsToPass(student: Competitor, above: Competitor) {
  return hundredths(Math.max(0, scoreFor(above).total - scoreFor(student).total + (student.diversification > above.diversification ? 0 : 0.01)));
}
export function stateFinalists(rows: Competitor[]) {
  const counts = new Map<string, number>();
  return rankCompetitors(rows).filter((row) => {
    const count = counts.get(row.school) ?? 0;
    if (!row.eligible || count >= PROPOSED_SCHOOL_PLACES) return false;
    counts.set(row.school, count + 1); return true;
  });
}
export function simulationMetrics(state: DemoState) {
  const allocation = diversificationBreakdown(state);
  const progress = pathwayProgress(state);
  const history = equityHistory(state);
  return { ...allocation, ...progress,
    riskReturn: riskAdjustedReturn(history.map((p) => p.equity), history.map((p) => p.benchmark), allocation.maxCompanyPercent),
    // A cap breach earns no diversification component in the proposed competition model.
    diversification: allocation.capBreach ? 0 : allocation.score,
  };
}
export function sampleCompetitors(cohorts: Cohort[]): Competitor[] {
  const schools = [
    { school: "Cairns North demo school", region: "Cairns", cohortId: "sample-cairns" },
    { school: "Townsville Bay demo school", region: "Townsville", cohortId: "sample-townsville" },
    { school: "Brisbane River demo school", region: "Brisbane", cohortId: "sample-brisbane" },
    { school: "Regional Plains demo school", region: "Regional QLD", cohortId: "sample-regional" },
    ...cohorts.map((c) => ({ school: c.school, region: "FNQ", cohortId: c.id })),
  ];
  return schools.flatMap((s, index) => [0, 1, 2].map((n) => ({
    ...s, id: `${s.cohortId}:${n}`, handle: `Analyst_${index * 3 + n + 12}_${s.region === "FNQ" ? "FNQ" : "QLD"}`,
    riskReturn: 62 + (index * 7 + n * 4) % 24, diversification: 78 + (index * 3 + n * 5) % 21,
    mastery: 76 + (index * 4 + n * 6) % 24, xp: 400 + n * 300,
    eligible: n !== 2, defenseSubmitted: n === 0,
  })));
}
