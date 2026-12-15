import { describe, expect, it } from "vitest";
import { initialDemo } from "@/lib/demo-engine";
import { buildEvidence, gateRows, nextStep, watchlistReasonOk, type AccountRecords } from "@/lib/tower-steps";
import { towerStatus } from "@/lib/equity-tower";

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
  it("class-only tasks never become the next step", () => {
    const e = buildEvidence({ ...base, xp: 200, watchlistReasons: 3, awardKeys: ["lesson:1", "lesson:2"] }, initialDemo());
    const s = towerStatus(e);
    expect(s.next?.id).toBe(3);
    expect(gateRows(3, e).find((r) => r.key === "compare")?.done).toBe(false);
    expect(nextStep(3, e, s.xpToNext)?.title).toBe("Write one thesis sentence");
  });
  it("sample evidence never ticks a box", () => {
    const e = { ...buildEvidence({ ...base, watchlistReasons: 5 }, initialDemo()), source: "sample" as const };
    expect(gateRows(2, e).every((r) => !r.done)).toBe(true);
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
});
