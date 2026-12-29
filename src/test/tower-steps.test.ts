import { describe, expect, it } from "vitest";
import { initialDemo } from "@/lib/demo-engine";
import { buildEvidence, gateRows, guardrailCheck, nextStep, towerStage, watchlistReasonOk, type AccountRecords } from "@/lib/tower-steps";
import { towerStatus, type FloorId } from "@/lib/equity-tower";

const base: AccountRecords = { xp: 0, awardKeys: [], watchlistReasons: 0, comparisons: 0, priceMoveExplanations: 0, weeklyReviews: 0, recordedCloses: 0, latestTotalProfit: null, defenseSubmitted: false, overrides: [] };

describe("tower next step", () => {
  it("new Junior Cadet is asked to pick a company they know", () => {
    const e = buildEvidence(base, initialDemo());
    const s = towerStatus(e);
    expect(s.floor.name).toBe("Junior Cadet");
    expect(nextStep(s.next!.id, e, s.xpToNext)?.title).toBe("Pick a company you know");
  });
  it("next step is the first Still needed task", () => {
    const e = buildEvidence({ ...base, xp: 30, watchlistReasons: 3 }, initialDemo());
    const s = towerStatus(e);
    expect(s.floor.name).toBe("Teller");
    const firstNeeded = gateRows(s.next!.id, e).find((r) => !r.done)!;
    expect(firstNeeded.key).toBe("module-1");
    expect(nextStep(s.next!.id, e, s.xpToNext)?.title).toBe(firstNeeded.step.title);
  });
  it("picks added without reasons are asked for reasons to earn the Teller XP", () => {
    const e = buildEvidence(base, { ...initialDemo(), watchlist: ["CBA", "WOW", "BHP"] });
    const s = towerStatus(e);
    expect(s.floor.name).toBe("Junior Cadet");
    expect(nextStep(s.next!.id, e, s.xpToNext)?.title).toBe("Say why you picked each company");
  });
  it("promises reason XP once: 10 XP per pick still without a reason, nothing for adding alone", () => {
    const fresh = buildEvidence(base, { ...initialDemo(), watchlist: ["CBA"] });
    expect(gateRows(2, fresh).find((r) => r.key === "watch-3")?.step.xp).toBe(0);
    expect(nextStep(2, fresh, 30)?.xp).toBe(30);
    const oneReason = buildEvidence({ ...base, xp: 10, watchlistReasons: 1 }, { ...initialDemo(), watchlist: ["CBA", "WOW", "BHP"] });
    expect(nextStep(2, oneReason, 20)).toMatchObject({ title: "Say why you picked each company", xp: 20 });
    const teller = buildEvidence({ ...base, xp: 30, watchlistReasons: 2, awardKeys: ["lesson:1", "lesson:2"] }, { ...initialDemo(), watchlist: ["CBA", "WOW", "BHP"] });
    expect(nextStep(3, teller, 320)).toMatchObject({ title: "Give a reason for each of your 3 picks", xp: 10 });
  });
  it("a full module is shown as 250 XP wherever a module is the next step", () => {
    const e = buildEvidence({ ...base, xp: 230, watchlistReasons: 3, awardKeys: ["lesson:1", "lesson:2"] }, { ...initialDemo(), watchlist: ["CBA", "WOW", "BHP"] });
    expect(nextStep(3, e, 120)).toMatchObject({ title: "Earn 120 more XP in the next module", xp: 250 });
    expect(gateRows(3, e).find((r) => r.key === "module-1")?.step.xp).toBe(250);
  });
  it("comparing two companies is an Analyst task", () => {
    const e = buildEvidence({ ...base, xp: 700, startingFloor: { floor: 4, radarKept: true } }, initialDemo());
    const s = towerStatus(e);
    expect(s.next?.id).toBe(5);
    expect(nextStep(5, e, s.xpToNext)?.target).toBe("compare");
  });
  it("sample evidence never ticks a box", () => {
    const e = { ...buildEvidence({ ...base, watchlistReasons: 5 }, initialDemo()), source: "sample" as const };
    expect(gateRows(3, e).every((r) => !r.done)).toBe(true);
    expect(gateRows(3, e).every((r) => r.progress === "Sample preview — no task is ticked")).toBe(true);
  });
  it("shows real progress against the required amounts", () => {
    const e = buildEvidence({ ...base, watchlistReasons: 1, awardKeys: ["lesson:3"] }, { ...initialDemo(), watchlist: ["CBA"] });
    expect(gateRows(2, e).find((r) => r.key === "watch-3")?.progress).toBe("1 of 3 companies added");
    expect(gateRows(3, e).find((r) => r.key === "watch-reasons")?.progress).toBe("1 of 3 companies with reasons");
    // Course Module 5 is the permanent lesson 3; Module 3 is lesson 6.
    expect(gateRows(5, e).find((r) => r.key === "module-5")).toMatchObject({ done: true, progress: "Company Fundamentals & Valuation · completed, quiz passed" });
    expect(gateRows(5, e).find((r) => r.key === "module-6")?.done).toBe(false);
    expect(gateRows(4, e).find((r) => r.key === "module-3")?.done).toBe(false);
  });
  it("grandfathered Analyst keeps Radar", () => {
    const e = buildEvidence({ ...base, xp: 440, startingFloor: { floor: 4, radarKept: true } }, initialDemo());
    const s = towerStatus(e);
    expect(s.floor.name).toBe("Analyst");
    expect(s.radarUnlocked).toBe(true);
  });
});

describe("short Watchlist reasons", () => {
  it("accepts a genuine short Year 10 reason", () => {
    expect(watchlistReasonOk("I shop there")).toBe(true);
  });
  it("still requires a few words and eight characters", () => {
    expect(watchlistReasonOk("shopping")).toBe(false);
    expect(watchlistReasonOk("I shop")).toBe(false);
  });
  it("stages group floors in pairs after the Lobby", () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((f) => towerStage(f as FloorId))).toEqual([0, 1, 1, 2, 2, 3, 3]);
  });
  it("guardrail meter flags a holding over 20% and a core under 40%", () => {
    const g = guardrailCheck([
      { code: "VAS", sector: "ETF", etf: true, core: true, percent: 30 },
      { code: "CBA", sector: "Financials", etf: false, core: false, percent: 25 },
      { code: "BHP", sector: "Materials", etf: false, core: false, percent: 15 },
      { code: "CSL", sector: "Health Care", etf: false, core: false, percent: 10 },
    ]);
    expect(g.core.ok).toBe(false);
    expect(g.largest).toMatchObject({ code: "CBA", ok: false });
    expect(g.holdings.ok).toBe(true);
    expect(g.sectors).toMatchObject({ count: 4, ok: true });
  });
});
