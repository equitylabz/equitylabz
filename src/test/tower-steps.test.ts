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
  it("next step is the first available Still needed gate", () => {
    const e = buildEvidence({ ...base, watchlistReasons: 3 }, initialDemo());
    const s = towerStatus(e);
    const firstNeeded = gateRows(s.next!.id, e).find((r) => !r.done)!;
    expect(firstNeeded.key).toBe("module-1");
    expect(nextStep(s.next!.id, e, s.xpToNext)?.title).toBe(firstNeeded.step.title);
  });
  it("compare is now a student step on Floor 3", () => {
    const e = buildEvidence({ ...base, xp: 200, watchlistReasons: 3, awardKeys: ["lesson:1", "lesson:2"] }, initialDemo());
    const s = towerStatus(e);
    expect(s.next?.id).toBe(3);
    expect(gateRows(3, e).find((r) => r.key === "compare")?.done).toBe(false);
    expect(nextStep(3, e, s.xpToNext)?.target).toBe("compare");
  });
  it("sample evidence never ticks a box", () => {
    const e = { ...buildEvidence({ ...base, watchlistReasons: 5 }, initialDemo()), source: "sample" as const };
    expect(gateRows(2, e).every((r) => !r.done)).toBe(true);
    expect(gateRows(2, e).every((r) => r.progress === "Sample preview — no task is ticked")).toBe(true);
  });
  it("shows real Watchlist and Pulse progress against the required amounts", () => {
    const e = buildEvidence({ ...base, watchlistReasons: 1 }, { ...initialDemo(), pulseDays: ["2026-12-14", "2026-12-15"] });
    expect(gateRows(2, e).find((r) => r.key === "watch-reasons")?.progress).toBe("1 of 3 companies with reasons");
    expect(gateRows(4, e).find((r) => r.key === "pulse-3")?.progress).toBe("2 of 3 Pulse days");
  });
  it("shows both parts of a two-module requirement", () => {
    const e = buildEvidence({ ...base, awardKeys: ["lesson:3"] }, initialDemo());
    expect(gateRows(4, e).find((r) => r.key === "modules-3-4")?.progress).toBe("1 of 2 module checks passed");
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
