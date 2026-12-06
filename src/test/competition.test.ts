import { describe, expect, it } from "vitest";
import { balancedMasteryScore, championshipGates, pointsToPass, rankCompetitors, riskAdjustedReturn, simulationMetrics, stateFinalists, type Competitor } from "@/lib/competition";
import { defenseInputSchema, DEFENSE_XP, lockSampleDefense, wordCount } from "@/lib/competition-defense";
import { initialDemo } from "@/lib/demo-engine";

const row = (id: string, riskReturn = 80, diversification = 80): Competitor => ({ id, handle: id, school: "Demo school", cohortId: "demo", region: "QLD", riskReturn, diversification, mastery: 80, xp: 0, eligible: true, defenseSubmitted: false });
const eligible = { parentConsentVerified: true, corePercent: 40, theses: 3, mastery: 75, capBreach: false };
const input = (words = 150) => ({ body: Array.from({ length: words }, () => "evidence").join(" "), evidence: [{ id: "one", ticker: "VAS", text: "A diversified fund still carries market risk." }], strategy: { corePercent: 40, diversification: 80, mastery: 75, completed: 10 } });
describe("Proposed Balanced Mastery competition", () => {
  it("weights risk-adjusted return at exactly 50%", () => expect(balancedMasteryScore(100, 0, 0).total).toBe(50));
  it("weights diversification at exactly 30%", () => expect(balancedMasteryScore(0, 100, 0).total).toBe(30));
  it("weights curriculum mastery at exactly 20%", () => expect(balancedMasteryScore(0, 0, 100).total).toBe(20));
  it("combines the three components on a bounded 0–100 scale", () => { expect(balancedMasteryScore(80, 90, 75).total).toBe(82); expect(balancedMasteryScore(200, -20, NaN).total).toBe(50); });
  it("requires verified consent, not sample acknowledgement", () => { expect(championshipGates(eligible).eligible).toBe(true); expect(championshipGates({ ...eligible, parentConsentVerified: false }).eligible).toBe(false); });
  it("requires at least 40% core ETF allocation", () => { expect(championshipGates({ ...eligible, corePercent: 39.99 }).eligible).toBe(false); expect(championshipGates(eligible).eligible).toBe(true); });
  it("requires at least three logged theses", () => { expect(championshipGates({ ...eligible, theses: 2 }).eligible).toBe(false); expect(championshipGates(eligible).eligible).toBe(true); });
  it("requires at least 75% course mastery", () => { expect(championshipGates({ ...eligible, mastery: 74.99 }).eligible).toBe(false); expect(championshipGates(eligible).eligible).toBe(true); });
  it("disqualifies a company-cap breach", () => expect(championshipGates({ ...eligible, capBreach: true }).eligible).toBe(false));
  it("breaks equal scores with higher diversification", () => { const a = row("a", 80, 80); const b = row("b", 74, 90); expect(balancedMasteryScore(a.riskReturn, a.diversification, a.mastery).total).toBe(balancedMasteryScore(b.riskReturn, b.diversification, b.mastery).total); expect(rankCompetitors([a, b])[0]?.id).toBe("b"); expect(pointsToPass(a, b)).toBe(0.01); expect(pointsToPass(b, a)).toBe(0); });
  it("penalizes extreme volatility at the same final return", () => { const benchmark = [10000, 10000, 10000]; expect(riskAdjustedReturn([10000, 12500, 10200], benchmark, 20)).toBeLessThan(riskAdjustedReturn([10000, 10100, 10200], benchmark, 20)); });
  it("penalizes single-company concentration over 20%", () => { expect(riskAdjustedReturn([10000, 10200], [10000, 10100], 80)).toBeLessThan(riskAdjustedReturn([10000, 10200], [10000, 10100], 20)); });
  it("does not invent observed returns or mastery for an empty account", () => { const m = simulationMetrics(initialDemo()); expect(m.riskReturn).toBe(0); expect(m.mastery).toBe(0); expect(m.diversification).toBe(0); });
  it("uses ten modules in the mastery denominator", () => expect(simulationMetrics({ ...initialDemo(), scores: { "1": 3 } }).mastery).toBe(10));
  it("selects only the proposed top three eligible qualifiers per school", () => { const rows = Array.from({ length: 5 }, (_, i) => row(String(i), 80 + i)); rows.push({ ...row("ineligible", 100), eligible: false }); expect(stateFinalists(rows).map((r) => r.id)).toEqual(["4", "3", "2"]); });
});
describe("Portfolio defense", () => {
  it("accepts 150–300 words inclusive, not 149 or 301", () => { for (const n of [150, 300]) expect(defenseInputSchema.safeParse(input(n)).success).toBe(true); for (const n of [149, 301]) expect(defenseInputSchema.safeParse(input(n)).success).toBe(false); expect(wordCount(" one\n two\tthree ")).toBe(3); });
  it("requires one to three distinct thesis evidence items", () => { const valid = input(); expect(defenseInputSchema.safeParse({ ...valid, evidence: [] }).success).toBe(false); const evidence = Array.from({ length: 3 }, (_, i) => ({ id: String(i), ticker: "VAS", text: "A diversified fund still carries market risk." })); expect(defenseInputSchema.safeParse({ ...valid, evidence }).success).toBe(true); expect(defenseInputSchema.safeParse({ ...valid, evidence: [...evidence, { ...evidence[0], id: "four" }] }).success).toBe(false); expect(defenseInputSchema.safeParse({ ...valid, evidence: [valid.evidence[0], valid.evidence[0]] }).success).toBe(false); });
  it("locks the first submission and timestamp on repeat clicks", () => { const saved = lockSampleDefense(undefined, input(), "2026-12-06T04:23:00.000Z"); expect(lockSampleDefense(saved, input(200), "2026-12-07T04:23:00.000Z")).toBe(saved); expect(saved.at).toBe("2026-12-06T04:23:00.000Z"); });
  it("sets the once-only defense reward to 150 XP", () => expect(DEFENSE_XP).toBe(150));
});