import { describe, expect, it } from "vitest";
import { towerStatus, towerBadges, grandfatheredFloor, GATES, type TowerEvidence } from "@/lib/equity-tower";
import { earnedXpKeys } from "@/lib/xp-awards";
import { initialDemo, type Order } from "@/lib/demo-engine";

const base = (over: Partial<TowerEvidence> = {}): TowerEvidence => ({
  source: "account", xp: 0, awardKeys: [], watchlist: [], watchlistReasons: 0, comparisons: 0,
  ordersWithThesis: 0, holdings: [], pulseDays: [], priceMoveExplanations: 0, weeklyReviews: 0,
  balancedCloses: 0, recordedCloses: 0, defenseSubmitted: false, latestTotalProfit: null, ...over,
});
const tellerReady = { watchlist: ["BHP", "CBA", "CSL"], watchlistReasons: 3, awardKeys: ["lesson:1"] };

describe("Equity Tower promotion", () => {
  it("XP alone never promotes", () => {
    const s = towerStatus(base({ xp: 5000 }));
    expect(s.floor.name).toBe("Junior Cadet");
    expect(s.stillNeeded).toContain("Add 3 Watchlist companies, each with a reason");
  });
  it("gates alone never promote without the XP threshold", () => {
    expect(towerStatus(base({ ...tellerReady, xp: 149 })).floor.name).toBe("Junior Cadet");
    expect(towerStatus(base({ ...tellerReady, xp: 150 })).floor.name).toBe("Teller");
  });
  it("reports XP to the next floor", () => {
    expect(towerStatus(base({ ...tellerReady, xp: 200 })).xpToNext).toBe(150);
  });
  it("sample data never satisfies a gate", () => {
    const s = towerStatus(base({ ...tellerReady, xp: 5000, source: "sample" }));
    expect(s.floor.id).toBe(1);
    expect(s.done).toEqual([]);
    expect(towerBadges(base({ ...tellerReady, source: "sample" })).some((b) => b.earned)).toBe(false);
  });
});

describe("grandfathering", () => {
  it("maps the old ladder once", () => {
    expect([0, 250, 600, 1000].map(grandfatheredFloor)).toEqual([1, 4, 5, 6]);
  });
  it("keeps the floor and Radar but applies the next floor in full", () => {
    const s = towerStatus(base({ xp: 5000, startingFloor: { floor: 4, radarKept: true } }));
    expect(s.floor.name).toBe("Analyst");
    expect(s.radarUnlocked).toBe(true);
    expect(s.stillNeeded.length).toBe(GATES[5].length);
  });
  it("keeps Radar for an existing Junior Cadet", () => {
    expect(towerStatus(base({ startingFloor: { floor: 1, radarKept: true } })).radarUnlocked).toBe(true);
    expect(towerStatus(base()).radarUnlocked).toBe(false);
  });
});

describe("badges and overrides", () => {
  it("badges never change the floor", () => {
    const e = base({ watchlist: ["BHP"], latestTotalProfit: 900, pulseDays: ["a", "b", "c", "d", "e"] });
    expect(towerBadges(e).find((b) => b.key === "positive-return")?.earned).toBe(true);
    expect(towerStatus(e).floor.id).toBe(1);
  });
  it("a teacher gate override counts, XP still required", () => {
    const e = base({ awardKeys: ["lesson:1"], xp: 150, overrides: [{ kind: "gate", gateKey: "watch-reasons" }] });
    expect(towerStatus(e).floor.name).toBe("Teller");
    expect(towerStatus({ ...e, xp: 10 }).floor.name).toBe("Junior Cadet");
  });
  it("radar and competition unlock only by override below Analyst", () => {
    const s = towerStatus(base({ overrides: [{ kind: "radar" }, { kind: "competition" }] }));
    expect(s.radarUnlocked && s.competitionUnlocked).toBe(true);
    expect(towerStatus(base()).competitionUnlocked).toBe(false);
  });
});

describe("new XP keys", () => {
  it("pays first order once and Pulse days once each, max 20", () => {
    const days = Array.from({ length: 25 }, (_, i) => `2026-11-${String(i + 1).padStart(2, "0")}`);
    const s = { ...initialDemo(), pulseDays: [...days, days[0]!],
      orders: [1, 2].map((i): Order => ({ id: String(i), code: "BHP", quantity: 1, side: "buy", thesis: "Steady miner.", quadrant: "Drift", placedDay: 0, status: "filled" })) };
    const keys = earnedXpKeys(s, 0);
    expect(keys.filter((k) => k === "order:first")).toHaveLength(1);
    expect(keys.filter((k) => k.startsWith("pulse:"))).toHaveLength(20);
  });
});
