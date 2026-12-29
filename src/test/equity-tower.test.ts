import { describe, expect, it } from "vitest";
import { towerStatus, towerBadges, grandfatheredFloor, floorForXp, floorProgress, xpLine, FLOORS, GATES, type TowerEvidence } from "@/lib/equity-tower";
import { earnedXpKeys } from "@/lib/xp-awards";
import { initialDemo, type Order } from "@/lib/demo-engine";

const base = (over: Partial<TowerEvidence> = {}): TowerEvidence => ({
  source: "account", xp: 0, awardKeys: [], watchlist: [], watchlistReasons: 0, comparisons: 0,
  ordersWithThesis: 0, holdings: [], pulseDays: [], priceMoveExplanations: 0, weeklyReviews: 0,
  balancedCloses: 0, recordedCloses: 0, defenseSubmitted: false, latestTotalProfit: null, ...over,
});
const tellerReady = { watchlist: ["BHP", "CBA", "CSL"], watchlistReasons: 3 };
const bankerReady = { ...tellerReady, awardKeys: ["lesson:1", "lesson:2"] };

describe("Equity Tower promotion", () => {
  it("XP alone never promotes", () => {
    const s = towerStatus(base({ xp: 5000 }));
    expect(s.floor.name).toBe("Junior Cadet");
    expect(s.stillNeeded).toContain("Add 3 companies you know to your Watchlist");
  });
  it("gates alone never promote without the XP threshold", () => {
    expect(towerStatus(base({ ...tellerReady, xp: 29 })).floor.name).toBe("Junior Cadet");
    expect(towerStatus(base({ ...tellerReady, xp: 30 })).floor.name).toBe("Teller");
  });
  it("three Watchlist picks with reasons (30 XP) reach Teller on day one", () => {
    expect(towerStatus(base({ ...tellerReady, xp: 30 })).floor.id).toBe(2);
  });
  it("reports XP to the next floor", () => {
    expect(towerStatus(base({ ...tellerReady, xp: 200 })).xpToNext).toBe(150);
  });
  it("never shows negative XP: with the XP but tasks left, the line points to the tasks", () => {
    const wealth = FLOORS[5]!;
    expect(xpLine(1155, wealth)).toBe("245 XP to Wealth Planner");
    expect(xpLine(1400, wealth)).toBe("XP reached · finish your tasks");
    expect(xpLine(1645, wealth)).toBe("XP reached · finish your tasks");
    expect(xpLine(5000, null)).toBe("Top floor");
  });
  it("places each task on the approved floor", () => {
    const keys = (f: 2 | 3 | 4 | 5 | 6 | 7) => GATES[f].map((g) => g.key);
    expect(keys(2)).toEqual(["watch-3"]);
    expect(keys(3)).toEqual(["module-1", "module-2", "watch-reasons"]);
    expect(keys(4)).toEqual(["thesis-sentence", "first-order", "module-3", "module-4"]);
    expect(keys(5)).toEqual(["compare", "module-5", "module-6"]);
    expect(keys(6)).toEqual(["hold-4", "core-40", "cap-20", "module-7", "module-8"]);
    expect(keys(7)).toEqual(["weekly-reviews", "explain-move", "module-9", "module-10", "sustained", "balanced-mastery"]);
  });
  it("Teller needs Modules 1 and 2 plus a reason for each pick to reach Banker", () => {
    expect(towerStatus(base({ ...tellerReady, awardKeys: ["lesson:1"], xp: 400 })).floor.name).toBe("Teller");
    expect(towerStatus(base({ ...bankerReady, xp: 350 })).floor.name).toBe("Banker");
  });
  it("each module is its own task, ticked off one at a time by the course number students see", () => {
    // Course Module 5 is permanent lesson 3 and Module 6 is lesson 7.
    const analyst = base({ xp: 5000, comparisons: 1, startingFloor: { floor: 4, radarKept: true } });
    const one = towerStatus({ ...analyst, awardKeys: ["lesson:3"] });
    expect(one.done).toContain("Finish Module 5 and pass its quiz");
    expect(one.stillNeeded).toEqual(["Finish Module 6 and pass its quiz"]);
    expect(one.floor.id).toBe(4);
    expect(towerStatus({ ...analyst, awardKeys: ["lesson:3", "lesson:7"] }).floor.id).toBe(5);
  });
  it("reading the Pulse is never required for a floor", () => {
    const e = base({ ...bankerReady, xp: 650, ordersWithThesis: 1, awardKeys: ["lesson:1", "lesson:2", "lesson:6", "lesson:5"] });
    expect(e.pulseDays).toEqual([]);
    expect(towerStatus(e).floor.name).toBe("Analyst");
  });
  it("Investor needs a comparison; price moves and weekly reviews wait for Wealth Planner", () => {
    const analyst = base({ xp: 5000, startingFloor: { floor: 4, radarKept: true }, awardKeys: ["lesson:3", "lesson:7"] });
    expect(towerStatus(analyst).floor.id).toBe(4);
    expect(towerStatus({ ...analyst, comparisons: 1 }).floor.id).toBe(5);
  });
  it("sample data never satisfies a gate", () => {
    const s = towerStatus(base({ ...tellerReady, xp: 5000, source: "sample" }));
    expect(s.floor.id).toBe(1);
    expect(s.done).toEqual([]);
    expect(towerBadges(base({ ...tellerReady, source: "sample" })).some((b) => b.earned)).toBe(false);
  });
});

describe("floor thresholds by XP", () => {
  it("names sample standings with the Tower thresholds 30 / 350 / 650 / 1,000 / 1,400 / 1,850", () => {
    expect([0, 29, 30, 300, 350, 650, 999, 1000, 1400, 1849, 1850].map((xp) => floorForXp(xp).name)).toEqual([
      "Junior Cadet", "Junior Cadet", "Teller", "Teller", "Banker", "Analyst", "Analyst", "Investor", "Wealth Planner", "Wealth Planner", "Portfolio Manager",
    ]);
  });
  it("fills the XP bar within the current floor's band", () => {
    expect(floorProgress(190, FLOORS[1]!, FLOORS[2]!)).toBeCloseTo(0.5);
    expect(floorProgress(30, FLOORS[1]!, FLOORS[2]!)).toBe(0);
    expect(floorProgress(5000, FLOORS[1]!, FLOORS[2]!)).toBe(1);
    expect(floorProgress(1850, FLOORS[6]!, null)).toBe(1);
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
    const e = base({ xp: 30, overrides: [{ kind: "gate", gateKey: "watch-3" }] });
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
